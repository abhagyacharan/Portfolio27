import type { ReactNode } from 'react';

/** A few slightly different strokes, so two marks in one paragraph don't look stamped. */
const STROKES = [
  'M1 7.8 C 12 6.4, 26 9.6, 44 7.4 C 60 5.6, 78 8.8, 92 6.2 Q 96 5.4, 99 4.2',
  'M1.5 6.2 C 14 8.8, 30 5.2, 50 7.6 C 66 9.2, 82 5.4, 95 7.2 Q 97.5 7.6, 99 6.4',
  'M2 8.2 C 18 5.8, 36 9.4, 56 6.6 C 72 4.8, 86 8.4, 98 5.8',
] as const;

/** The two pen colours: the blue field and the orange signal (tokens.css). */
const TONES = { blue: 'var(--field)', orange: 'var(--signal)' } as const;
export type PenTone = keyof typeof TONES;

/**
 * A word underlined as if with a pen: one uneven stroke, blue or orange, that draws from left to
 * right (`pen-draw` in globals.css). The stroke keeps its width however wide the word is.
 * `variant` picks the stroke shape and how long it waits, so marks draw one after another.
 */
export function PenUnderline({
  variant = 0,
  tone = 'blue',
  children,
}: {
  variant?: number;
  tone?: PenTone;
  children: ReactNode;
}) {
  return (
    <span
      className="pen-underline"
      style={
        { '--pen-delay': `${variant * 350}ms`, '--pen-color': TONES[tone] } as React.CSSProperties
      }
    >
      {children}
      <svg aria-hidden="true" focusable="false" viewBox="0 0 100 12" preserveAspectRatio="none">
        <path d={STROKES[variant % STROKES.length]} pathLength={1} />
      </svg>
    </span>
  );
}
