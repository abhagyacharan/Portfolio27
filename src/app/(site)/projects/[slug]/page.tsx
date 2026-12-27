import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ProjectPage } from '@/components/project/ProjectPage';
import { getPages, getProject, getProjects } from '@/content';
import { nextProject } from '@/lib/projects';

type Props = { params: Promise<{ slug: string }> };

// Only the released projects in content/ have a page; placeholders and anything else are a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return getProjects()
    .filter((project) => !project.placeholder)
    .map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = getProject((await params).slug);
  if (!project || project.placeholder) return {};
  return { title: project.title, description: project.oneLiner };
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project || project.placeholder) notFound();
  return (
    <ProjectPage
      project={project}
      next={nextProject(getProjects(), slug)}
      labels={getPages().ui.project}
    />
  );
}
