'use client';

import { useState } from 'react';
import type { Demos } from '@/content/demos';
import { cn } from '@/lib/cn';
import { MenuPath } from './MenuPath';
import { Passes } from './Passes';
import { YourEye } from './YourEye';

const ALL = ['passes', 'menu', 'eye'] as const;

/**
 * Three small details to try, one at a time in the same place. Everything in them is sized in em
 * (`.details` in globals.css), so they grow with the block and never change its height.
 * Not on a phone: there the words are enough.
 */
export function Details({ copy }: { copy: Demos['belief'] }) {
  const [open, setOpen] = useState<(typeof ALL)[number]>('passes');
  return (
    <div
      role="group"
      aria-label={copy.label}
      className="details hidden self-end font-medium desk:block"
    >
      <div className="flex gap-x-[1.25em]">
        {ALL.map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={open === name}
            onClick={() => setOpen(name)}
            className={cn(
              'relative cursor-pointer py-[0.55em] font-semibold tracking-[-0.02em] whitespace-nowrap transition-colors duration-200 before:absolute before:-inset-x-1.5 before:-inset-y-1',
              'after:absolute after:inset-x-0 after:bottom-[0.3em] after:h-0.5 after:origin-left after:bg-current after:transition-[scale] after:duration-350 after:ease-out-soft',
              open === name
                ? 'text-on-field'
                : 'text-on-field-soft after:scale-x-0 hover:text-on-field hover:after:scale-x-100',
            )}
          >
            {copy[name].name}
          </button>
        ))}
      </div>
      <div key={open} className="turn mt-[0.6em]">
        {open === 'passes' ? (
          <Passes copy={copy.passes} />
        ) : open === 'menu' ? (
          <MenuPath copy={copy.menu} />
        ) : (
          <YourEye copy={copy.eye} />
        )}
      </div>
    </div>
  );
}

/** Under each of them: what to press, and a line that says what is going on. */
export function Below({ children, say }: { children: React.ReactNode; say: string }) {
  return (
    <div className="mt-[0.9em] flex min-h-[4.3em] items-start gap-x-[1.1em]">
      <div className="shrink-0">{children}</div>
      <p
        aria-live="polite"
        className="min-w-0 pt-[0.1em] leading-[1.35] text-pretty text-on-field-soft"
      >
        {say}
      </p>
    </div>
  );
}
