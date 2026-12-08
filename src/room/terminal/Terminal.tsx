'use client';

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type MouseEvent,
} from 'react';
import { useRouter } from 'next/navigation';
import { X } from 'lucide-react';
import { Dialog } from 'radix-ui';
import { cn } from '@/lib/cn';
import { complete } from '@/lib/terminal/complete';
import { EMPTY_HISTORY, recordHistory, walkHistory } from '@/lib/terminal/history';
import { START_STATE } from '@/lib/terminal/path';
import { promptText, run } from '@/lib/terminal/run';
import type { ShellState, TerminalData, TerminalEffect, TerminalLine } from '@/lib/terminal/types';
import { useRoomStore } from '../store';
import { useReducedMotion } from '../useReducedMotion';
import { useTerminalStore } from './store';

/** Oldest log lines are dropped past this, so a long session keeps the DOM small. */
const MAX_ENTRIES = 300;

type EntryInput =
  { kind: 'input'; prompt: string; text: string } | { kind: 'output'; line: TerminalLine };
type Entry = EntryInput & { id: number };

export type TerminalProps = {
  /** From `terminalData()` (src/room/terminal/data.ts), built on the server. */
  data: TerminalData;
  /** The live room is on this page: `open <folder>` opens its panel instead of navigating. */
  inRoom: boolean;
};

/** True when the text input's caret is a collapsed cursor at the end with no hidden overflow. */
function caretAtEnd(input: HTMLInputElement | null): boolean {
  if (!input || document.activeElement !== input) return false;
  const end = input.value.length;
  return (
    input.selectionStart === end &&
    input.selectionEnd === end &&
    input.scrollWidth <= input.clientWidth
  );
}

function isExternal(href: string): boolean {
  return /^https?:\/\//i.test(href);
}

function Line({ line }: { line: TerminalLine }) {
  const tone = line.tone === 'error' ? 'text-signal' : line.tone === 'muted' ? 'text-muted' : '';
  // min-h-lh: an empty line still takes a line's height; shrink-0 so a wrapped line in the
  // scrolling column keeps its full height instead of shrinking to that minimum.
  return (
    <p className={cn('min-h-lh shrink-0 break-words whitespace-pre-wrap', tone)}>
      {line.href ? (
        <a
          href={line.href}
          {...(isExternal(line.href) ? { target: '_blank', rel: 'noreferrer' } : {})}
          className="text-ink underline decoration-line-strong underline-offset-4 transition-colors duration-200 ease-out-soft hover:text-signal hover:decoration-signal"
        >
          {line.text}
        </a>
      ) : (
        line.text
      )}
    </p>
  );
}

/**
 * The room terminal: a small read-only shell over the site's content (spec §3.8) in a modal console
 * (Radix Dialog: focus trap, Esc, focus back to the opener). The room behind it is dimmed and
 * blurred. Open and close it through useTerminalStore. Tab completes commands and paths, up and
 * down walk history, Ctrl+L clears, Ctrl+C drops the line; output goes to a polite live region.
 * Commands are pure (src/lib/terminal/run.ts); this component prints their lines, keeps the working
 * directory and runs their effects. The log and the folder stay between openings on the same page.
 */
export function Terminal({ data, inRoom }: TerminalProps) {
  const { ui } = data;
  const open = useTerminalStore((state) => state.open);
  const hide = useTerminalStore((state) => state.hide);
  const router = useRouter();
  const reducedMotion = useReducedMotion();

  const [entries, setEntries] = useState<Entry[]>([]);
  const [value, setValue] = useState('');
  const [shell, setShell] = useState<ShellState>(START_STATE);
  const [blockCaret, setBlockCaret] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const caret = useRef<HTMLSpanElement>(null);
  const history = useRef(EMPTY_HISTORY);
  const nextId = useRef(0);
  /** An effect to run once the dialog has closed and Radix has finished with focus. */
  const pending = useRef<TerminalEffect | null>(null);

  const prompt = promptText(ui, shell.cwd);

  const withIds = (items: EntryInput[]): Entry[] =>
    items.map((item) => ({ ...item, id: nextId.current++ }));
  const append = (items: EntryInput[]) => {
    const added = withIds(items);
    setEntries((current) => [...current, ...added].slice(-MAX_ENTRIES));
  };

  const syncCaret = () => setBlockCaret(caretAtEnd(input.current));

  // Programmatic changes (history, completion) put the cursor at the end, after React's update.
  const replaceValue = (next: string) => {
    setValue(next);
    requestAnimationFrame(() => {
      const element = input.current;
      if (!element) return;
      element.setSelectionRange(next.length, next.length);
      element.scrollLeft = element.scrollWidth;
      syncCaret();
    });
  };

  // The store outlives the page: leaving it with the terminal open (back button, a link) must
  // not open it on the next page with the room.
  useEffect(() => () => useTerminalStore.getState().hide(), []);

  // Newest output in view.
  useEffect(() => {
    const element = log.current;
    if (element) element.scrollTop = element.scrollHeight;
  }, [entries, open]);

  // The block caret blinks after a short pause, restarting on every keystroke; steady with
  // reduced motion.
  useEffect(() => {
    const element = caret.current;
    if (!element || reducedMotion) return;
    const animation = element.animate(
      [{ opacity: 1 }, { opacity: 1, offset: 0.5 }, { opacity: 0, offset: 0.5 }, { opacity: 0 }],
      { duration: 1000, delay: 500, iterations: Infinity },
    );
    return () => animation.cancel();
  }, [blockCaret, value, reducedMotion]);

  const runEffect = (effect: TerminalEffect) => {
    switch (effect.type) {
      case 'clear':
        return;
      case 'close':
        hide();
        return;
      case 'open':
        pending.current = effect;
        hide();
        return;
      case 'navigate':
        pending.current = effect;
        hide();
        router.push(effect.href);
        return;
      case 'external':
        // A new tab (or the mail app); the terminal stays open for when the visitor comes back.
        if (/^mailto:/i.test(effect.href)) window.location.assign(effect.href);
        else window.open(effect.href, '_blank', 'noopener,noreferrer');
        return;
    }
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const command = value;
    history.current = recordHistory(history.current, command);
    const result = run(command, data, {
      room: inRoom,
      state: shell,
      history: history.current.entries,
    });
    setShell(result.state);
    replaceValue('');
    const output = result.lines.map((line) => ({ kind: 'output' as const, line }));
    if (result.effect?.type === 'clear') setEntries(withIds(output));
    else append([{ kind: 'input', prompt, text: command }, ...output]);
    if (result.effect) runEffect(result.effect);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.ctrlKey && !event.altKey && !event.metaKey) {
      const key = event.key.toLowerCase();
      if (key === 'l') {
        event.preventDefault();
        setEntries([]);
        return;
      }
      // Ctrl+C with nothing selected drops the line, like a shell; with a selection it copies.
      if (key === 'c' && input.current?.selectionStart === input.current?.selectionEnd) {
        event.preventDefault();
        append([{ kind: 'input', prompt, text: `${value}^C` }]);
        replaceValue('');
        return;
      }
    }
    if (event.key === 'Tab' && !event.shiftKey && value.trim() !== '') {
      // With text typed, Tab completes; on an empty line it moves focus as usual. Stop it here:
      // Radix's focus trap would otherwise loop focus from this last field to the close button.
      event.preventDefault();
      event.stopPropagation();
      const completion = complete(value, data, shell.cwd);
      if (completion.value !== value) replaceValue(completion.value);
      if (completion.options.length > 1) {
        append([{ kind: 'output', line: { text: completion.options.join('  '), tone: 'muted' } }]);
      }
      return;
    }
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault();
      const step = walkHistory(history.current, event.key === 'ArrowUp' ? -1 : 1, value);
      history.current = step.history;
      replaceValue(step.value);
    }
  };

  // Clicking the empty part of the log puts the cursor back in the input (keeps text selectable).
  const onLogClick = (event: MouseEvent) => {
    if ((event.target as HTMLElement).closest('a')) return;
    if (window.getSelection()?.toString()) return;
    input.current?.focus();
  };

  return (
    <Dialog.Root open={open} onOpenChange={(next) => (next ? undefined : hide())}>
      <Dialog.Portal>
        {/* The room behind is dimmed and blurred while the terminal is open. */}
        {/* Light tokens: the room has no dark mode, so the dimming stays ink in either site theme. */}
        <Dialog.Overlay
          data-theme="light"
          data-terminal-overlay=""
          className="fixed inset-0 z-50 bg-ink/40 backdrop-blur-[6px] data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0"
        />
        <Dialog.Content
          data-theme="dark"
          data-terminal=""
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            input.current?.focus();
            syncCaret();
          }}
          onCloseAutoFocus={(event) => {
            // No Dialog.Trigger here, so give focus back ourselves, or hand over to the panel.
            event.preventDefault();
            const effect = pending.current;
            pending.current = null;
            const opener = useTerminalStore.getState().opener;
            if (effect?.type === 'open') {
              useRoomStore.getState().open(effect.id, opener);
              return;
            }
            if (opener?.isConnected) opener.focus({ preventScroll: true });
          }}
          // Esc closes only the terminal, not a room panel open behind it.
          onEscapeKeyDown={(event) => event.stopPropagation()}
          className="fixed top-3 left-1/2 z-50 flex max-h-[52dvh] w-[min(760px,calc(100vw-24px))] -translate-x-1/2 flex-col overflow-hidden rounded-xs border border-line bg-bg font-mono text-ink shadow-panel outline-none data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0 desk:top-[14vh] desk:max-h-[70vh]"
        >
          <header className="flex items-center justify-between gap-4 border-b border-line py-1.5 pr-1.5 pl-4">
            <Dialog.Title className="truncate text-xs font-medium tracking-normal text-muted">
              {ui.title} <span aria-hidden="true">· {prompt.replace(/\$$/, '')}</span>
            </Dialog.Title>
            <Dialog.Close
              aria-label={ui.close}
              className="relative grid size-8 shrink-0 cursor-pointer place-items-center border border-transparent text-muted transition-colors duration-200 ease-out-soft after:absolute after:-inset-1.5 hover:border-line hover:text-ink"
            >
              <X aria-hidden="true" className="size-3.5" />
            </Dialog.Close>
          </header>
          <Dialog.Description className="sr-only">{ui.description}</Dialog.Description>

          {/* Clicking the log refocuses the input: a mouse convenience; keyboard focus never leaves it. */}
          <div
            ref={log}
            role="log"
            aria-live="polite"
            aria-label={ui.title}
            onClick={onLogClick}
            className="flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto px-4 pt-3 pb-2 text-[13px] leading-relaxed text-ink-soft empty:p-0 desk:px-5 desk:pt-4 desk:text-sm"
          >
            {entries.map((entry) =>
              entry.kind === 'input' ? (
                <p
                  key={entry.id}
                  className="mt-2 shrink-0 break-words whitespace-pre-wrap text-ink first:mt-0"
                >
                  <span aria-hidden="true" className="text-signal">
                    {entry.prompt}{' '}
                  </span>
                  {entry.text}
                </p>
              ) : (
                <Line key={entry.id} line={entry.line} />
              ),
            )}
          </div>

          {/* A long prompt pushes the input onto its own line, like a narrow terminal. */}
          <form
            onSubmit={onSubmit}
            className="flex flex-wrap items-center gap-x-2.5 border-t border-line px-4 py-2.5 transition-colors duration-200 ease-out-soft focus-within:border-signal desk:px-5 desk:py-3"
          >
            <span
              data-terminal-prompt=""
              aria-hidden="true"
              className="shrink-0 text-[16px] text-signal desk:text-[15px]"
            >
              {prompt}
            </span>
            <div className="relative min-w-[12ch] flex-1">
              <input
                ref={input}
                type="text"
                value={value}
                aria-label={ui.inputLabel}
                autoComplete="off"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                enterKeyHint="go"
                onChange={(event) => {
                  setValue(event.target.value);
                  syncCaret();
                }}
                onKeyDown={onKeyDown}
                onKeyUp={syncCaret}
                onSelect={syncCaret}
                onFocus={syncCaret}
                onBlur={() => setBlockCaret(false)}
                // The row's orange top rule and the block caret show focus instead of the ring.
                // 16px on phones so iOS does not zoom in on focus.
                className={cn(
                  'block h-7 w-full bg-transparent p-0 font-mono text-[16px] text-ink outline-none focus-visible:outline-none desk:text-[15px]',
                  blockCaret && 'caret-transparent',
                )}
              />
              {blockCaret ? (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 flex items-center font-mono text-[16px] whitespace-pre desk:text-[15px]"
                >
                  <span className="invisible">{value}</span>
                  <span ref={caret} className="inline-block h-[1.15em] w-[0.55em] bg-signal" />
                </span>
              ) : null}
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
