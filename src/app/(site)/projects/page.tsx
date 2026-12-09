import type { Metadata } from 'next';
import { PageHeader } from '@/components/site/PageHeader';
import { ProjectGrid } from '@/components/site/ProjectGrid';
import { Partition } from '@/components/site/Partition';
import { StackList } from '@/components/site/StackList';
import { Cell, Section } from '@/components/ui';
import { getPages, getProjects, getSite } from '@/content';

export function generateMetadata(): Metadata {
  const page = getPages().projects;
  return { title: page.name, description: page.intro };
}

export default function ProjectsPage() {
  const page = getPages().projects;
  const projects = getProjects();
  const { stack } = getSite();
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
      {/* The tools behind them, from content/site.json (the same list as under About). */}
      {stack.length > 0 ? (
        <Section aria-labelledby="projects-stack" className="reveal">
          <Cell pad="none" className="px-6 py-10 desk:px-10 desk:py-14">
            <h2 id="projects-stack" className="mb-8 type-title">
              {page.stackHeading}
            </h2>
            <StackList stack={stack} variant="columns" />
          </Cell>
        </Section>
      ) : null}
    </>
  );
}
