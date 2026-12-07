import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PageContainer } from '@/components/site/PageContainer';
import { ProjectDetail } from '@/components/site/ProjectDetail';
import { getPages, getProject, getProjects } from '@/content';
import { nextProject } from '@/lib/projects';

type Props = { params: Promise<{ slug: string }> };

// Only the projects in content/ exist; anything else is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return getProjects().map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = getProject((await params).slug);
  if (!project) return {};
  return { title: project.title, description: project.oneLiner };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();
  return (
    <PageContainer spacing="detail">
      <ProjectDetail
        project={project}
        next={nextProject(getProjects(), slug)}
        labels={getPages().ui.project}
      />
    </PageContainer>
  );
}
