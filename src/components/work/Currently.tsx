import { ArrowUpRight } from 'lucide-react';
import { Ruled, RuledRow } from '@/components/Ruled';
import type { Pages } from '@/content';
import { timeAgo, type Commit } from '@/lib/live';

/** What I'm on now, and the latest commit when GitHub is connected. */
export function Currently({
  heading,
  rows,
  commit,
  labels,
}: {
  heading: string;
  rows: Pages['work']['currently'];
  commit: Commit | null;
  labels: Pages['live']['github'];
}) {
  return (
    <section
      id="work-currently"
      aria-labelledby="work-currently-heading"
      className="wrap pt-32 pb-36 desk:pt-40 desk:pb-44"
    >
      <h2 id="work-currently-heading" className="type-huge">
        {heading}
      </h2>
      <Ruled>
        {rows.map((row) => (
          <RuledRow key={row.label} label={row.label}>
            {row.text}
          </RuledRow>
        ))}
        {commit ? (
          <RuledRow label={labels.heading}>
            <a href={commit.url} className="group block text-ink no-underline">
              <span className="font-semibold">{commit.message}</span>{' '}
              <ArrowUpRight
                aria-hidden="true"
                className="inline size-[1em] transition-[translate] duration-500 ease-spring group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
              <span className="sr-only">{labels.view}</span>
              <span className="mt-1 block text-ink-soft">
                {commit.repo.split('/').at(-1)},{' '}
                {/* "3h ago" may tick over between the server render and hydration. */}
                <time dateTime={commit.at} suppressHydrationWarning>
                  {timeAgo(commit.at)}
                </time>
              </span>
            </a>
          </RuledRow>
        ) : null}
      </Ruled>
    </section>
  );
}
