import type { Metadata } from 'next';
import { PageContainer } from '@/components/site/PageContainer';
import { PageHeader } from '@/components/site/PageHeader';
import { RoomLink } from '@/components/site/RoomLink';
import { ProjectGrid } from '@/components/site/ProjectGrid';
import { getPages, getProjects } from '@/content';

export function generateMetadata(): Metadata {
  const page = getPages().projects;
  return { title: page.name, description: page.intro };
}

export default function ProjectsPage() {
  const page = getPages().projects;
  return (
    <PageContainer>
      <PageHeader title={page.title} intro={page.intro} />
      <RoomLink id="desk" className="mt-6" />
      <ProjectGrid projects={getProjects()} placeholderLabel={page.placeholderLabel} />
    </PageContainer>
  );
}
