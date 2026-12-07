import { ArrowUpRight } from 'lucide-react';
import { ActivityList } from '@/components/live/ActivityList';
import { LatestActivity } from '@/components/live/LatestActivity';
import { MovesTotals } from '@/components/live/MovesTotals';
import { StravaCredit } from '@/components/live/StravaCredit';
import { Cell, Cells, Field, PillLink, Section } from '@/components/ui';
import type { Pages } from '@/content';
import { isLiveHref } from '@/lib/links';
import type { MovesSummary } from '@/lib/live/types';

type MovesLiveProps = {
  summary: MovesSummary;
  copy: Pages['moves']['empty'];
  strava: Pages['live']['strava'];
};

/**
 * Moves with Strava data (public activities only): the latest outing beside the credit, the year's
 * totals as stat cells on the page's blue field, then the recent outings as rows.
 */
export function MovesLive({ summary, copy, strava }: MovesLiveProps) {
  const latest = summary.recent[0] ?? null;
  return (
    <>
      {latest ? (
        <Section aria-labelledby="moves-latest-heading" className="reveal">
          <Cells cols="wide">
            <Cell pad="lg" className="flex flex-col gap-6 desk:py-14">
              <h2 id="moves-latest-heading" className="type-title">
                {strava.latest}
              </h2>
              <LatestActivity activity={latest} labels={strava} />
            </Cell>
            <Cell pad="lg" className="flex flex-col items-start justify-end gap-4">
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
        <Field pad="none">
          <h2 id="moves-totals-heading" className="sr-only">
            {strava.thisYear}
          </h2>
          <MovesTotals summary={summary} labels={strava} unit={copy.unit} period={copy.period} />
        </Field>
      </Section>

      {summary.recent.length > 1 ? (
        <Section aria-labelledby="moves-recent-heading" className="reveal">
          <Cell pad="lg" className="desk:py-14">
            <h2 id="moves-recent-heading" className="mb-4 type-title">
              {strava.recent}
            </h2>
            <ActivityList activities={summary.recent} labels={strava} thumbnails />
          </Cell>
        </Section>
      ) : null}
    </>
  );
}
