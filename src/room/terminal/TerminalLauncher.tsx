'use client';

import { SquareTerminal } from 'lucide-react';
import { cn } from '@/lib/cn';
import { TERMINAL_HOTKEY } from '@/lib/terminal/hotkey';
import { useTerminalStore } from './store';

export type TerminalLauncherProps = {
  /** Button text and accessible name (content/terminal.json `button`). */
  label: string;
  className?: string;
};

/**
 * The button that opens the terminal and becomes the element focus returns to. It sits in the
 * room corner beside the light toggle and shares its square, hairline look.
 */
export function TerminalLauncher({ label, className }: TerminalLauncherProps) {
  const open = useTerminalStore((state) => state.open);
  return (
    <button
      type="button"
      // The left monitor in the room opens the terminal and hands focus back here.
      data-terminal-launcher=""
      aria-haspopup="dialog"
      aria-expanded={open}
      aria-keyshortcuts={TERMINAL_HOTKEY}
      onClick={(event) => useTerminalStore.getState().show(event.currentTarget)}
      className={cn(
        'inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-sm border border-line bg-bg/80 px-3.5 text-xs font-medium text-ink backdrop-blur',
        'transition-colors duration-200 ease-out-soft hover:border-line-strong',
        className,
      )}
    >
      <SquareTerminal aria-hidden="true" strokeWidth={1.75} className="size-3.5 text-muted" />
      {label}
      <kbd
        aria-hidden="true"
        className="hidden border border-line px-1.5 font-mono text-[11px] leading-4 text-muted desk:inline-block"
      >
        {TERMINAL_HOTKEY}
      </kbd>
    </button>
  );
}
