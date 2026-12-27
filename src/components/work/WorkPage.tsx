import { LooseParts } from '@/components/parts/LooseParts';
import { getDemos, getPages, getProjects, getResumeHref, getSite } from '@/content';
import type { Commit } from '@/lib/live';
import { toolUse } from '@/lib/tools';
import { Belief } from './Belief';
import { Currently } from './Currently';
import { Hero } from './Hero';
import { Path } from './Path';
import { Projects } from './Projects';
import { Tools } from './Tools';

/**
 * Work: who I am, what I've built (with a working piece of each) and what with, how I got here, what
 * I believe, and what I'm on and looking for now.
 */
export function WorkPage({ commit }: { commit: Commit | null }) {
  const site = getSite();
  const pages = getPages();
  const { work, home, ui } = pages;
  const demos = getDemos();
  const projects = getProjects();
  return (
    <>
      <Hero site={site} labels={ui.links} resumeHref={getResumeHref()} demos={demos} />
      <Projects
        projects={projects}
        title={work.sections.projects}
        placeholderLabel={pages.projects.placeholderLabel}
        labels={ui.project}
        demos={demos}
      />
      {site.stack.length > 0 ? (
        <Tools
          heading={work.sections.stack}
          groups={toolUse(site.stack, projects)}
          projects={projects.map(({ slug, title }) => ({ slug, title }))}
        />
      ) : null}
      <Path
        heading={work.sections.path}
        site={site}
        present={home.timeline.present}
        next={home.timeline.next}
      />
      <Belief copy={work} button={demos.belief} />
      <Currently
        heading={work.sections.currently}
        rows={work.currently}
        commit={commit}
        labels={pages.live.github}
      />
      <LooseParts />
    </>
  );
}
