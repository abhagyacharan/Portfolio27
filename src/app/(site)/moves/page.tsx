import type { Metadata } from 'next';
import { RideList } from '@/components/rides/RideList';
import { MovesEmpty } from '@/components/site/MovesEmpty';
import { MovesLive } from '@/components/site/MovesLive';
import { PageHeader } from '@/components/site/PageHeader';
import { Partition } from '@/components/site/Partition';
import { Section } from '@/components/ui';
import { getPages, getRides } from '@/content';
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
  return (
    <>
      <PageHeader title={page.title} intro={page.intro} fill />
      <Partition />
      {rides.length > 0 ? (
        <>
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
