'use client';

import { ArrowUp } from 'lucide-react';

/** The way back to the start: smoothly, or at once with reduced motion. */
export function BackToTop({ label }: { label: string }) {
  const onClick = () => {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' });
    // Keyboard users land back at the top too: the first link of the header.
    document.querySelector<HTMLElement>('header a')?.focus({ preventScroll: true });
  };
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="grid size-13 shrink-0 cursor-pointer place-items-center rounded-full bg-on-night text-night transition-[scale] duration-500 ease-spring active:scale-90 [@media(hover:hover)]:hover:scale-108"
    >
      <ArrowUp aria-hidden="true" strokeWidth={2.5} className="size-5" />
    </button>
  );
}
