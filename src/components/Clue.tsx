import type { CSSProperties, ReactNode } from 'react';
import { cn } from '@/lib/cn';

/** Drawn from the words to the thing. All but `right` and `up-right` stand before the words. */
const ARROWS = {
  down: { line: 'M35 7C18 5 9 15 11 34', head: 'M3 25l8 9 9-8' },
  up: { line: 'M35 33C18 35 9 25 11 6', head: 'M3 15l8-9 9 8' },
  'up-right': { line: 'M5 33c17 2 26-8 24-27', head: 'M37 15l-8-9-9 8' },
  right: { line: 'M4 30C8 15 20 10 36 14', head: 'M28 5l8 9-10 7' },
};

/**
 * A note in the margin that says what can be done with something, with an arrow drawn to it. It hangs
 * a little askew and past the edge of the page's column, so that it is seen: place it with classes.
 */
export function Clue({
  children,
  point,
  className,
  style,
}: {
  children: ReactNode;
  point: keyof typeof ARROWS;
  className?: string;
  style?: CSSProperties;
}) {
  const { line, head } = ARROWS[point];
  return (
    <p
      className={cn(
        'flex w-max gap-2 text-[16px] leading-[1.2] font-semibold tracking-[-0.02em] text-ink desk:text-[clamp(17px,1.35vw,22px)]',
        point === 'down' ? 'items-start' : 'items-end',
        className,
      )}
      style={style}
    >
      <svg
        viewBox="0 0 40 40"
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
        strokeWidth={3}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={cn(
          'clue-arrow size-11 shrink-0 text-orange',
          point.endsWith('right') && 'order-1',
          // Only the arrow reaches over what it points at, not the words.
          point === 'down' ? 'mt-3 -mb-6' : 'mb-1',
        )}
      >
        <path d={line} pathLength={1} />
        <path d={head} pathLength={1} />
      </svg>
      <span className="text-balance">{children}</span>
    </p>
  );
}
