import { ArrowUpRight } from 'lucide-react';
import { ActivityList } from '@/components/live/ActivityList';
import { LatestActivity } from '@/components/live/LatestActivity';
import { MovesTotals } from '@/components/live/MovesTotals';
import { StravaCredit } from '@/components/live/StravaCredit';
import { Cell, Cells, PillLink, Section } from '@/components/ui';
import type { Pages } from '@/content';
import { isLiveHref } from '@/lib/links';
import type { MovesSummary } from '@/lib/live/types';

type MovesLiveProps = {
  summary: MovesSummary;
  copy: Pages['moves']['empty'];
  strava: Pages['live']['strava'];
  /** The section heading (content `moves.rides.stravaHeading`). */
  heading?: string;
};

/**
 * The Strava section under the rides (public activities only), kept small: a heading, the latest
 * outing beside the credit, the year's totals, then the recent outings as rows. No blue field here;
 * the page's one field holds the ride totals. It sits under Life's "Rides and trips" h2: its
 * heading is an h3 and its parts' headings h4s (h3s when there is no heading).
 */
export function MovesLive({ summary, copy, strava, heading }: MovesLiveProps) {
  const latest = summary.recent[0] ?? null;
  const Sub = heading ? 'h4' : 'h3';
  const parts = (
    <>
      {latest ? (
        <Section aria-labelledby="moves-latest-heading" className="reveal">
          <Cells cols="wide">
            <Cell pad="md" className="flex flex-col gap-4">
              <Sub id="moves-latest-heading" className="type-body font-medium">
                {strava.latest}
              </Sub>
              <LatestActivity activity={latest} labels={strava} />
            </Cell>
            <Cell pad="md" className="flex flex-col items-start justify-end gap-4">
              {copy.cta && isLiveHref(copy.cta.href) ? (
                <PillLink href={copy.cta.href} size="md">
                  {copy.cta.label}
                  <ArrowUpRight aria-hidden="true" strokeWidth={1.75} />
                </PillLink>
              ) : null}
              <StravaCredit label={strava.credit} className="text-muted" />
            </Cell>
          </Cells>
        </Section>
      ) : null}

      <Section aria-labelledby="moves-totals-heading" className="reveal">
        <Sub id="moves-totals-heading" className="sr-only">
          {strava.thisYear}
        </Sub>
        <MovesTotals summary={summary} labels={strava} unit={copy.unit} period={copy.period} />
      </Section>

      {summary.recent.length > 1 ? (
        <Section aria-labelledby="moves-recent-heading" className="reveal">
          <Cell pad="md">
            <Sub id="moves-recent-heading" className="mb-4 type-body font-medium">
              {strava.recent}
            </Sub>
            <ActivityList activities={summary.recent} labels={strava} thumbnails />
          </Cell>
        </Section>
      ) : null}
    </>
  );
  if (!heading) return parts;
  return (
    // One region: the heading and everything under it.
    <section aria-labelledby="moves-strava-heading">
      <Section as="div" className="reveal">
        <Cell pad="none" className="px-6 py-6 desk:px-10">
          <h3 id="moves-strava-heading" className="type-title">
            {heading}
          </h3>
        </Cell>
      </Section>
      {parts}
    </section>
  );
}
