import type { Metadata } from 'next';
import { MusicGrid } from '@/components/site/MusicGrid';
import { PageContainer } from '@/components/site/PageContainer';
import { PageHeader } from '@/components/site/PageHeader';
import { getMusic, getPages } from '@/content';

export function generateMetadata(): Metadata {
  const page = getPages().music;
  return { title: page.name, description: page.intro };
}

export default function MusicPage() {
  const page = getPages().music;
  return (
    <PageContainer>
      <PageHeader kicker={page.kicker} title={page.title} intro={page.intro} />
      <MusicGrid heading={page.gridHeading} entries={getMusic()} />
    </PageContainer>
  );
}
