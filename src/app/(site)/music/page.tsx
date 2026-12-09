import type { Metadata } from 'next';
import { MusicGrid } from '@/components/site/MusicGrid';
import { PageHeader } from '@/components/site/PageHeader';
import { Partition } from '@/components/site/Partition';
import { LiveTrack } from '@/components/live/LiveTrack';
import { getPages } from '@/content';
import { liveData } from '@/server/live';

// Rendered again at most once a minute (ADR 0013); the now-playing line updates itself.
export const revalidate = 60;

export function generateMetadata(): Metadata {
  const page = getPages().music;
  return { title: page.name, description: page.intro };
}

export default async function MusicPage() {
  const pages = getPages();
  const page = pages.music;
  // Only a live track: the albums below already show the first entry. The albums are the most
  // played (with covers) from ListenBrainz, else the hand-written list.
  const { liveTrack, albums } = await liveData();
  return (
    <>
      <PageHeader title={page.title} intro={page.intro} fill />
      <Partition />
      {/* Kept live in the browser: a new song shows within seconds. */}
      <LiveTrack initial={liveTrack} labels={pages.live.music} variant="page" />
      <MusicGrid
        heading={page.gridHeading}
        entries={albums}
        moreLabels={{ more: page.showMore, less: page.showLess }}
      />
    </>
  );
}
