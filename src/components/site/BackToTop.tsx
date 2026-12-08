'use client';

import { ArrowUp } from 'lucide-react';

/** A round arrow that scrolls to the top (smoothly, or at once with reduced motion). */
export function BackToTop({ label }: { label: string }) {
  const onClick = () => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    // Keyboard users land back at the top of the page: the first link of the header.
    document.querySelector<HTMLElement>('header a')?.focus({ preventScroll: true });
  };
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="grid size-12 shrink-0 cursor-pointer place-items-center rounded-pill border border-line-strong bg-transparent text-ink transition-[background-color,border-color,color,transform] duration-300 ease-out-soft hover:border-signal hover:bg-signal hover:text-on-signal focus-visible:border-signal focus-visible:bg-signal focus-visible:text-on-signal motion-safe:hover:-translate-y-0.5"
    >
      <ArrowUp aria-hidden="true" strokeWidth={1.75} className="size-5" />
    </button>
  );
}
