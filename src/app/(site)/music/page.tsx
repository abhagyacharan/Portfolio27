import type { Metadata } from 'next';
import { MusicGrid } from '@/components/site/MusicGrid';
import { PageHeader } from '@/components/site/PageHeader';
import { RoomLink } from '@/components/site/RoomLink';
import { NowPlaying } from '@/components/live/NowPlaying';
import { Cell, Section } from '@/components/ui';
import { getMusic, getPages } from '@/content';
import { liveData } from '@/server/live';

// The Last.fm track: rendered again at most once a minute (ADR 0013).
export const revalidate = 60;

export function generateMetadata(): Metadata {
  const page = getPages().music;
  return { title: page.name, description: page.intro };
}

export default async function MusicPage() {
  const pages = getPages();
  const page = pages.music;
  // Only a live track: the curated list below already shows the first entry.
  const { liveTrack } = await liveData();
  return (
    <>
      <PageHeader title={page.title} intro={page.intro} />
      <RoomLink id="records" />
      {liveTrack ? (
        <Section className="reveal">
          <Cell pad="lg">
            <NowPlaying track={liveTrack} labels={pages.live.music} />
          </Cell>
        </Section>
      ) : null}
      <MusicGrid heading={page.gridHeading} entries={getMusic()} />
    </>
  );
}
