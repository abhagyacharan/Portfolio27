import { Accented } from '@/components/Accented';
import type { Pages } from '@/content';
import type { Contributions } from '@/lib/live/types';
import { fillTemplate } from '@/lib/template';
import { Calendar } from './Calendar';

/**
 * A year of my work as GitHub counts it, a square for each day. No list of the latest commits: GitHub's
 * public feed can miss pushes for days, so "latest" would not be true (ADR 0025).
 */
export function Commits({
  calendar,
  labels,
  profile,
}: {
  calendar: Contributions | null;
  labels: Pages['live']['github'];
  /** My page on GitHub. */
  profile: string;
}) {
  if (!calendar) return null;
  return (
    <section id="commits" aria-labelledby="commits-heading" className="wrap pt-32 desk:pt-44">
      <div className="flex flex-col gap-x-12 gap-y-5 desk:flex-row desk:items-end desk:justify-between">
        <h2
          id="commits-heading"
          className="rise type-huge whitespace-nowrap max-desk:text-[min(54px,13.6vw)] desk:shrink-0"
        >
          <Accented title={labels.heading} />
        </h2>
        <div className="rise type-lede desk:pb-1 desk:text-right">
          <p className="text-ink-soft max-desk:text-[min(19px,4.4vw)] max-desk:whitespace-nowrap desk:max-w-[17em] desk:text-balance">
            {fillTemplate(labels.total, { count: calendar.total.toLocaleString('en-IN') })}
          </p>
          <a
            href={profile}
            className="relative quiet-link font-semibold text-muted [--rule:var(--blue)] before:absolute before:-inset-x-2 before:-inset-y-2 hover:text-ink max-desk:mt-2 max-desk:inline-block max-desk:bg-[length:100%_2px] max-desk:text-ink"
          >
            {labels.profile}
          </a>
        </div>
      </div>
      <Calendar calendar={calendar} labels={labels} />
    </section>
  );
}
