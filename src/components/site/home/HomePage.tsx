import { HomeBelief } from '@/components/site/home/HomeBelief';
import { HomeCurrently } from '@/components/site/home/HomeCurrently';
import { HomeHero } from '@/components/site/home/HomeHero';
import { HomePath } from '@/components/site/home/HomePath';
import { HOME_PAD, HomeSection } from '@/components/site/home/HomeSection';
import { WorkTitle } from '@/components/site/home/WorkTitle';
import { ProjectGrid } from '@/components/site/ProjectGrid';
import { StackList } from '@/components/site/StackList';
import { Cell, Section } from '@/components/ui';
import { getPages, getProjects, getResumeHref, getSite } from '@/content';

/**
 * Work (phase 8 spec §4): the professional single scroll on the dashed grid. The intro alone on
 * the first screen at desktop, then the projects, the path on the blue field, the tools, what I
 * believe and what I'm on now. It renders inside SubpageShell's `main`, so the header and footer
 * are the layout's; /room renders it too, under the room.
 */
export function HomePage() {
  const site = getSite();
  const pages = getPages();
  const { work, home, ui } = pages;
  const resumeHref = getResumeHref();
  return (
    <>
      {/* The first screen on desktop: who I am fills it (under the 64px header). */}
      <HomeHero
        site={site}
        links={[
          { href: site.links.email, label: ui.links.contact, tone: 'field' },
          ...(resumeHref
            ? [{ href: resumeHref, label: ui.links.resume, tone: 'signal' as const }]
            : []),
        ]}
        socials={[
          { href: site.links.github, label: ui.links.github, icon: 'github' },
          { href: site.links.linkedin, label: ui.links.linkedin, icon: 'linkedin' },
          { href: site.links.x, label: ui.links.x, icon: 'x' },
        ]}
        className="desk:flex desk:min-h-[calc(100svh-64px)] desk:flex-col"
      />

      {/* One region, the heading and the list. The heading block carries the anchor and lands
          under the sticky header (60px on phones, 64px on desktop) from /#projects. */}
      <section aria-labelledby="work-projects">
        <Section as="div" id="projects" className="reveal scroll-mt-16">
          <Cell pad="none" className={HOME_PAD}>
            <WorkTitle id="work-projects" title={work.sections.projects} />
          </Cell>
        </Section>
        <ProjectGrid projects={getProjects()} placeholderLabel={pages.projects.placeholderLabel} />
      </section>

      <HomePath
        heading={work.sections.path}
        education={site.education}
        work={site.work}
        copy={{ next: home.timeline.next, present: home.timeline.present }}
      />

      {site.stack.length > 0 ? (
        <HomeSection id="work-stack" heading={work.sections.stack} measure={false}>
          <StackList stack={site.stack} variant="columns" />
        </HomeSection>
      ) : null}

      <HomeSection id="work-belief" heading={work.sections.belief} measure={false}>
        <HomeBelief text={work.belief} />
      </HomeSection>

      <HomeSection id="work-currently" heading={work.sections.currently}>
        <HomeCurrently rows={work.currently} nowLink={work.nowLink} />
      </HomeSection>
    </>
  );
}
