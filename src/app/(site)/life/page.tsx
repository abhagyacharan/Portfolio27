import type { Metadata } from 'next';
import { LiveTrack } from '@/components/live/LiveTrack';
import { RideList } from '@/components/rides/RideList';
import { HobbyList } from '@/components/site/life/HobbyList';
import { LifeSection } from '@/components/site/life/LifeSection';
import { MovesEmpty } from '@/components/site/MovesEmpty';
import { MovesLive } from '@/components/site/MovesLive';
import { MusicGrid } from '@/components/site/MusicGrid';
import { PageHeader } from '@/components/site/PageHeader';
import { Partition } from '@/components/site/Partition';
import { Section } from '@/components/ui';
import { getPages, getRides } from '@/content';
import { liveData } from '@/server/live';

// Strava and the music are rendered again at most once a minute (ADR 0013); the now-playing line
// updates itself in the browser.
export const revalidate = 60;

export function generateMetadata(): Metadata {
  const page = getPages().life;
  return { title: page.name, description: page.intro };
}

/** Life (phase 8 spec §5): rides and trips, music, Strava (when on), off the clock. */
export default async function LifePage() {
  const pages = getPages();
  const page = pages.life;
  const rideLabels = pages.moves.rides;
  const rides = getRides();
  const { moves, liveTrack, albums } = await liveData();
  const hasStrava = Boolean(moves && moves.recent.length > 0);
  return (
    <>
      {/* The title is the sentence; `intro` stays the page's description for search and sharing. */}
      <PageHeader title={page.title} fill inverted />
      <Partition />

      <LifeSection id="rides" heading={page.sections.rides} lead={page.ridesLead}>
        {rides.length > 0 ? (
          <Section as="div" className="reveal">
            <RideList rides={rides} labels={rideLabels} />
          </Section>
        ) : null}
        {rides.length === 0 ? (
          <p className="px-6 py-6 type-body text-muted desk:px-10">{rideLabels.empty}</p>
        ) : null}
      </LifeSection>

      <Partition />

      <LifeSection id="music" heading={page.sections.music} lead={page.musicLead}>
        <LiveTrack initial={liveTrack} labels={pages.live.music} variant="page" />
        <MusicGrid
          heading={pages.music.gridHeading}
          entries={albums}
          moreLabels={{ more: pages.music.showMore, less: pages.music.showLess }}
        />
      </LifeSection>

      {/* Strava: off until `life.showStrava` is true in content/pages.json. Then the year's
          totals, the latest outing and recent routes once the sync is on; until the sync, the
          "syncing soon" note and empty totals (never an error). */}
      {page.showStrava ? (
        <>
          <Partition />
          <LifeSection id="strava" heading={page.sections.strava} lead={page.stravaLead}>
            {moves && hasStrava ? (
              <MovesLive summary={moves} copy={pages.moves.empty} strava={pages.live.strava} />
            ) : (
              <MovesEmpty copy={pages.moves.empty} />
            )}
          </LifeSection>
        </>
      ) : null}

      <LifeSection id="off-the-clock" heading={page.sections.clock}>
        <HobbyList hobbies={page.hobbies} />
      </LifeSection>
    </>
  );
}
