import type { Metadata } from 'next';
import { RideList } from '@/components/rides/RideList';
import { MovesEmpty } from '@/components/site/MovesEmpty';
import { MovesLive } from '@/components/site/MovesLive';
import { PageHeader } from '@/components/site/PageHeader';
import { RoomLink } from '@/components/site/RoomLink';
import { Field, Section } from '@/components/ui';
import { getPages, getRides } from '@/content';
import { yearTotals } from '@/lib/rides/stats';
import { liveData } from '@/server/live';

// Strava data: rendered again at most once a minute (ADR 0013).
export const revalidate = 60;

export function generateMetadata(): Metadata {
  const page = getPages().moves;
  return { title: page.name, description: page.intro };
}

export default async function MovesPage() {
  const pages = getPages();
  const page = pages.moves;
  const labels = page.rides;
  const rides = getRides();
  const { moves } = await liveData();
  const hasStrava = Boolean(moves && moves.recent.length > 0);
  // Totals for the year of the newest ride, so the numbers are never a sad zero.
  const year = Number((rides[0]?.date ?? '').slice(0, 4)) || new Date().getFullYear();
  const totals = yearTotals(rides, year);
  return (
    <>
      <PageHeader title={page.title} intro={page.intro} />
      <RoomLink id="bike" />
      {rides.length > 0 ? (
        <>
          <Section aria-labelledby="moves-totals-heading" className="reveal">
            <h2 id="moves-totals-heading" className="sr-only">
              {labels.totalsHeading}
            </h2>
            <Field pad="none">
              <dl className="grid grid-cols-2 divide-x divide-dashed divide-line">
                <div className="flex min-w-0 flex-col gap-3 px-4 py-7 desk:p-10 desk:pb-12">
                  <dt className="label">{labels.count}</dt>
                  <dd className="tabular type-headline">{totals.count}</dd>
                  <dd className="type-body-s text-muted">{year}</dd>
                </div>
                <div className="flex min-w-0 flex-col gap-3 px-4 py-7 desk:p-10 desk:pb-12">
                  <dt className="label">{labels.km}</dt>
                  <dd className="tabular type-headline">{totals.km}</dd>
                  <dd className="type-body-s text-muted">{year}</dd>
                </div>
              </dl>
            </Field>
          </Section>
          <Section aria-label={labels.heading} className="reveal">
            <RideList rides={rides} labels={labels} />
          </Section>
        </>
      ) : null}
      {moves && hasStrava ? (
        <MovesLive
          summary={moves}
          copy={page.empty}
          strava={pages.live.strava}
          heading={labels.stravaHeading}
        />
      ) : null}
      {rides.length === 0 && !hasStrava ? (
        <>
          <MovesEmpty copy={page.empty} />
          <p className="px-6 py-6 type-body text-muted desk:px-10">{labels.empty}</p>
        </>
      ) : null}
    </>
  );
}
