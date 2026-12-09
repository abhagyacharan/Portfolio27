import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { WorkCopy } from '@/content';

type HomeCurrentlyProps = {
  rows: WorkCopy['currently'];
  /** The link to /now ("More on the Now page"). */
  nowLink: string;
};

/**
 * What I'm on right now: one row per line, its label in bold and the text running on after it
 * (the text starts lower-case and reads as one sentence with the label), then a link to /now. The
 * link draws its orange underline on hover and focus, and its arrow nudges right (no nudge with
 * reduced motion).
 */
export function HomeCurrently({ rows, nowLink }: HomeCurrentlyProps) {
  return (
    <>
      <ul>
        {rows.map((row) => (
          <li key={row.label} className="py-5 type-body text-ink-soft not-first:rule-t first:pt-0">
            <b className="font-semibold text-ink">{row.label}</b> {row.text}
          </li>
        ))}
      </ul>
      <Link
        href="/now"
        className="group mt-4 inline-flex min-h-11 w-fit items-center gap-1.5 text-[15px] text-ink no-underline decoration-signal decoration-2 underline-offset-4 hover:underline focus-visible:underline"
      >
        {nowLink}
        <ArrowRight
          aria-hidden="true"
          className="size-4 transition-transform duration-[350ms] ease-out-soft motion-safe:group-hover:translate-x-[3px]"
        />
      </Link>
    </>
  );
}
