import type { Metadata } from 'next';
import { MovesEmpty } from '@/components/site/MovesEmpty';
import { PageContainer } from '@/components/site/PageContainer';
import { PageHeader } from '@/components/site/PageHeader';
import { getPages } from '@/content';

export function generateMetadata(): Metadata {
  const page = getPages().moves;
  return { title: page.name, description: page.intro };
}

export default function MovesPage() {
  const page = getPages().moves;
  return (
    <PageContainer>
      <PageHeader kicker={page.kicker} title={page.title} intro={page.intro} />
      <MovesEmpty copy={page.empty} />
    </PageContainer>
  );
}
