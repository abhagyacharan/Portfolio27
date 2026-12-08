import type { Metadata } from 'next';
import { PageHeader } from '@/components/site/PageHeader';
import { ProjectGrid } from '@/components/site/ProjectGrid';
import { Partition } from '@/components/site/Partition';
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
      <PageHeader
        title={page.title}
        intro={page.intro}
        number={`(01) ${page.name} · ${shipped}`}
        fill
      />
      <Partition />
      <ProjectGrid projects={projects} placeholderLabel={page.placeholderLabel} label={page.name} />
    </>
  );
}
