import type { Metadata } from 'next';
import { MovesEmpty } from '@/components/site/MovesEmpty';
import { MovesLive } from '@/components/site/MovesLive';
import { PageHeader } from '@/components/site/PageHeader';
import { RoomLink } from '@/components/site/RoomLink';
import { getPages } from '@/content';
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
  const { moves } = await liveData();
  return (
    <>
      <PageHeader title={page.title} intro={page.intro} />
      <RoomLink id="bike" />
      {moves ? (
        <MovesLive summary={moves} copy={page.empty} strava={pages.live.strava} />
      ) : (
        <MovesEmpty copy={page.empty} />
      )}
    </>
  );
}
