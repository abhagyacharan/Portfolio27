'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { X } from 'lucide-react';
import type { Demos } from '@/content/demos';
import { cn } from '@/lib/cn';
import { fillTemplate } from '@/lib/template';
import { Below } from './Details';

const UNDO_MS = 5000;

/**
 * Deleting a task, better with every pass: it goes; the others close the gap; it leaves to the side;
 * and it can be brought back. All the rows are always there, so a gone one keeps its place in the order.
 */
export function Passes({ copy }: { copy: Demos['belief']['passes'] }) {
  const [pass, setPass] = useState(1);
  const [gone, setGone] = useState<number[]>([]);
  /** The one that can still be brought back. */
  const [undo, setUndo] = useState<number | null>(null);
  /** The time to undo stands still while someone is on their way to it. */
  const [held, setHeld] = useState(false);
  const list = useRef<HTMLUListElement>(null);
  const undoButton = useRef<HTMLButtonElement>(null);
  const byKeyboard = useRef(false);

  useEffect(() => {
    if (undo === null || held) return;
    const timer = setTimeout(() => setUndo(null), UNDO_MS);
    return () => clearTimeout(timer);
  }, [undo, held]);

  // An empty list fills up again, so there is always something to delete.
  useEffect(() => {
    if (gone.length < copy.rows.length || undo !== null) return;
    const timer = setTimeout(() => setGone([]), 900);
    return () => clearTimeout(timer);
  }, [gone, undo, copy.rows.length]);

  // The pressed button is gone: with the keyboard, go on from what is next.
  useEffect(() => {
    if (!byKeyboard.current) return;
    byKeyboard.current = false;
    (
      undoButton.current ?? list.current?.querySelector<HTMLElement>('li:not([inert]) button')
    )?.focus({ preventScroll: true });
  }, [gone]);

  const remove = (row: number, event: React.MouseEvent) => {
    byKeyboard.current = event.detail === 0;
    setGone((rows) => [...rows, row]);
    setHeld(false);
    setUndo(pass === 4 ? row : null);
  };
  const choose = (next: number) => {
    setPass(next);
    setGone([]);
    setUndo(null);
  };

  return (
    <>
      <div className="relative h-[11.2em] overflow-hidden rounded-[1.3em] bg-on-field text-mockr-ink [--focus:var(--field)]">
        <ul ref={list} data-pass={pass} className="passes">
          {copy.rows.map((title, row) => {
            const above = copy.rows.filter((_, i) => i < row && !gone.includes(i)).length;
            return (
              <li
                key={title}
                inert={gone.includes(row)}
                data-gone={gone.includes(row) ? '' : undefined}
                style={{ '--at': above } as CSSProperties}
              >
                <span className="min-w-0 truncate text-[1.12em] font-semibold tracking-[-0.02em]">
                  {title}
                </span>
                <button
                  type="button"
                  aria-label={fillTemplate(copy.delete, { title })}
                  onClick={(event) => remove(row, event)}
                  className="grid size-[2.8em] shrink-0 cursor-pointer place-items-center rounded-[0.7em] text-mockr-soft transition-[background-color,scale] duration-200 hover:bg-mockr-bar active:scale-90"
                >
                  <X aria-hidden="true" className="size-[1.25em]" strokeWidth={2.5} />
                </button>
              </li>
            );
          })}
        </ul>
        {undo === null ? null : (
          <div
            key={undo}
            role="status"
            onPointerEnter={() => setHeld(true)}
            onPointerLeave={() => setHeld(false)}
            onFocus={() => setHeld(true)}
            onBlur={() => setHeld(false)}
            className="undo absolute inset-x-[0.65em] bottom-[0.6em] flex h-[2.9em] items-center justify-between gap-3 rounded-[0.9em] bg-mockr-ink pr-[0.35em] pl-[1em] text-on-field [--focus:var(--on-field)]"
          >
            <span className="min-w-0 truncate">
              {fillTemplate(copy.gone, { title: copy.rows[undo]! })}
            </span>
            <button
              ref={undoButton}
              type="button"
              onClick={(event) => {
                byKeyboard.current = event.detail === 0;
                setGone((rows) => rows.filter((row) => row !== undo));
                setUndo(null);
              }}
              className="h-[2.2em] shrink-0 cursor-pointer rounded-[0.65em] bg-on-field px-[1em] font-semibold text-mockr-ink transition-[scale] duration-300 ease-spring active:scale-94"
            >
              {copy.undo}
            </button>
          </div>
        )}
      </div>
      <Below say={copy.steps[pass - 1]!}>
        <div className="flex gap-[0.55em]">
          {copy.steps.map((step, index) => {
            const n = index + 1;
            return (
              <button
                key={step}
                type="button"
                aria-label={fillTemplate(copy.pass, { n: String(n) })}
                aria-pressed={pass === n}
                onClick={() => choose(n)}
                // Once this pass was tried, the next one asks to be.
                className={cn('pass-number', gone.length > 0 && n === pass + 1 && 'is-next')}
              >
                {n}
              </button>
            );
          })}
        </div>
      </Below>
    </>
  );
}
