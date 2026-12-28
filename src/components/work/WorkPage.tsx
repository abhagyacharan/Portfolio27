import { LooseParts } from '@/components/parts/LooseParts';
import { getDemos, getPages, getProjects, getResumeHref, getSite } from '@/content';
import type { Commit, Contributions } from '@/lib/live/types';
import { toolUse } from '@/lib/tools';
import { Belief } from './Belief';
import { Commits } from './Commits';
import { Currently } from './Currently';
import { Hero } from './Hero';
import { Path } from './Path';
import { Projects } from './Projects';
import { Tools } from './Tools';

/**
 * Work: who I am, what I've built (with a working piece of each) and what with, how I got here, what
 * I believe, what I've been committing, and what I'm on and looking for now.
 */
export function WorkPage({
  commits,
  calendar,
}: {
  commits: Commit[];
  calendar: Contributions | null;
}) {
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
          clue={work.sections.stackClue}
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
      <Commits
        commits={commits}
        calendar={calendar}
        labels={pages.live.github}
        profile={site.links.github}
      />
      <Currently heading={work.sections.currently} rows={work.currently} />
      <LooseParts />
    </>
  );
}
