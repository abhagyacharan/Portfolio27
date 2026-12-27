import type { Metadata } from 'next';
import { LifePage } from '@/components/life/LifePage';
import { getPages, getRides } from '@/content';
import { liveData } from '@/server/live';

// Strava and the music are rendered again at most once a minute (ADR 0013); the now-playing line
// updates itself in the browser.
export const revalidate = 60;

export function generateMetadata(): Metadata {
  const page = getPages().life;
  return { title: page.name, description: page.intro };
}

/** Life: rides and trips, music, Strava (when on), off the clock. */
export default async function Life() {
  const { moves, liveTrack, albums } = await liveData();
  return (
    <LifePage
      pages={getPages()}
      outings={getRides()}
      track={liveTrack}
      albums={albums}
      moves={moves}
    />
  );
}
