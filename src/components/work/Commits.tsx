import { ArrowUpRight } from 'lucide-react';
import { Accented } from '@/components/Accented';
import type { Pages } from '@/content';
import { timeAgo } from '@/lib/live/format';
import type { Commit, Contributions } from '@/lib/live/types';
import { fillTemplate } from '@/lib/template';
import { Calendar } from './Calendar';

/** How many of the latest commits are listed: with the calendar they fill one screen. */
const LISTED = 3;

/**
 * A year of my work as GitHub counts it, a square for each day, and the latest commits under it. What
 * cannot be had is left out, and with nothing at all so is the section.
 */
export function Commits({
  commits,
  calendar,
  labels,
  profile,
}: {
  commits: Commit[];
  calendar: Contributions | null;
  labels: Pages['live']['github'];
  /** My page on GitHub. */
  profile: string;
}) {
  if (!calendar && commits.length === 0) return null;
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
          {calendar ? (
            <p className="text-ink-soft max-desk:text-[min(19px,4.4vw)] max-desk:whitespace-nowrap desk:max-w-[17em] desk:text-balance">
              {fillTemplate(labels.total, { count: calendar.total.toLocaleString('en-IN') })}
            </p>
          ) : null}
          <a
            href={profile}
            className="relative quiet-link font-semibold text-muted [--rule:var(--blue)] before:absolute before:-inset-x-2 before:-inset-y-2 hover:text-ink max-desk:mt-2 max-desk:inline-block max-desk:bg-[length:100%_2px] max-desk:text-ink"
          >
            {labels.profile}
          </a>
        </div>
      </div>
      {calendar ? <Calendar calendar={calendar} labels={labels} /> : null}
      {commits.length > 0 ? (
        <ul className="mt-8 border-t-[1.5px] border-line-strong desk:mt-[min(2.2vw,3.6svh)]">
          {commits.slice(0, LISTED).map((commit) => (
            <li key={commit.url} className="rise border-b-[1.5px] border-line-strong">
              <a
                href={commit.url}
                className="group flex flex-col gap-x-12 gap-y-0.5 py-4 text-ink no-underline desk:flex-row desk:items-baseline desk:justify-between desk:py-[min(1vw,1.7svh)]"
              >
                <span className="min-w-0 type-lede font-semibold desk:truncate">
                  {commit.message}{' '}
                  <ArrowUpRight
                    aria-hidden="true"
                    className="inline size-[1em] transition-[translate] duration-500 ease-spring group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                  <span className="sr-only">{labels.view}</span>
                </span>
                <span className="shrink-0 type-body text-muted">
                  {commit.repo.split('/').at(-1)},{' '}
                  {/* "3h ago" may tick over between the server render and hydration. */}
                  <time dateTime={commit.at} suppressHydrationWarning>
                    {timeAgo(commit.at)}
                  </time>
                </span>
              </a>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
