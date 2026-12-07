import type { Metadata } from 'next';
import { MovesEmpty } from '@/components/site/MovesEmpty';
import { PageContainer } from '@/components/site/PageContainer';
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
    <PageContainer>
      <PageHeader title={page.title} intro={page.intro} />
      <RoomLink id="bike" className="mt-6" />
      <MovesEmpty copy={page.empty} />
    </PageContainer>
  );
}
