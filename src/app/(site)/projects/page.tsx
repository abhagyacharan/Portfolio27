import type { Metadata } from 'next';
import { PageHeader } from '@/components/site/PageHeader';
import { ProjectGrid } from '@/components/site/ProjectGrid';
import { RoomLink } from '@/components/site/RoomLink';
import { getPages, getProjects } from '@/content';

export function generateMetadata(): Metadata {
  const page = getPages().projects;
  return { title: page.name, description: page.intro };
}

export default function ProjectsPage() {
  const page = getPages().projects;
  const projects = getProjects();
  const shipped = projects.filter((project) => !project.placeholder).length;
  return (
    <>
      <PageHeader title={page.title} intro={page.intro} number={`(01) ${page.name} · ${shipped}`} />
      <RoomLink id="desk" />
      <ProjectGrid projects={projects} placeholderLabel={page.placeholderLabel} label={page.name} />
    </>
  );
}
