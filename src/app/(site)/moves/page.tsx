import type { Metadata } from 'next';
import { MovesEmpty } from '@/components/site/MovesEmpty';
import { PageHeader } from '@/components/site/PageHeader';
import { RoomLink } from '@/components/site/RoomLink';
import { getPages } from '@/content';

export function generateMetadata(): Metadata {
  const page = getPages().moves;
  return { title: page.name, description: page.intro };
}

export default function MovesPage() {
  const page = getPages().moves;
  return (
    <>
      <PageHeader title={page.title} intro={page.intro} />
      <RoomLink id="bike" />
      <MovesEmpty copy={page.empty} />
    </>
  );
}
