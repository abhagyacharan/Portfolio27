import Link from 'next/link';
import { ArrowRight, Download } from 'lucide-react';
import { PillLink, SectionHeading } from '@/components/ui';
import type { Pages, Project, Site } from '@/content';
import { formatRange } from '@/lib/dates';
import { isLiveHref } from '@/lib/links';
import { HomeIntro } from './HomeIntro';
import { HomeRow } from './HomeRow';
import { OffTheClock } from './OffTheClock';

type HomeColumnProps = {
  site: Site;
  home: Pages['home'];
  ui: Pages['ui'];
  /** The résumé link, or null while there is no file yet. */
  resumeHref: string | null;
  status: string;
  projects: Project[];
  /** Room object pages, so the off-the-clock tiles can open the matching panel. */
  roomObjects: Pages['roomUi']['objects'];
};

/** The home text column (PRD §4.1): everything a visitor needs, in plain HTML. */
export function HomeColumn({
  site,
  home,
  ui,
  resumeHref,
  status,
  projects,
  roomObjects,
}: HomeColumnProps) {
  const { sections, links } = ui;
  const contact = site.email ? `mailto:${site.email}` : null;
  const profiles = [
    { label: links.github, href: site.links.github },
    { label: links.linkedin, href: site.links.linkedin },
    { label: links.x, href: site.links.x },
  ].filter((link) => isLiveHref(link.href));
  return (
    <div className="px-[22px] pt-11 pb-9 desk:overflow-y-auto desk:border-r desk:border-line desk:px-[52px] desk:pt-16 desk:pb-12">
      <main id="main">
        <HomeIntro site={site} statusPrefix={home.statusPrefix} status={status} />

        <section aria-labelledby="home-about" className="mt-11">
          <SectionHeading id="home-about">{sections.about}</SectionHeading>
          <p className="text-ink-soft">{site.about}</p>
        </section>

        <section aria-labelledby="home-work" className="mt-11">
          <SectionHeading id="home-work">{sections.work}</SectionHeading>
          {site.work.map((job) => (
            <HomeRow
              key={`${job.org}-${job.start}`}
              title={`${job.role} · ${job.org}`}
              meta={formatRange(job.start, job.end)}
              sub={job.summary}
            />
          ))}
        </section>

        <section aria-labelledby="home-projects" className="mt-11">
          <SectionHeading
            id="home-projects"
            aside={
              <Link
                href="/projects"
                className="inline-flex items-center gap-1 text-teal no-underline underline-offset-4 hover:underline"
              >
                {sections.seeAll}
                <ArrowRight aria-hidden="true" className="size-3" />
              </Link>
            }
          >
            {sections.projects}
          </SectionHeading>
          {projects.map((project) => (
            <HomeRow
              key={project.slug}
              href={`/projects/${project.slug}`}
              title={project.title}
              meta={
                project.stack.length > 0
                  ? project.stack.slice(0, 3).join(' · ')
                  : String(project.year)
              }
              sub={project.oneLiner}
              placeholder={project.placeholder}
            />
          ))}
        </section>

        <section aria-labelledby="home-clock" className="mt-11">
          <SectionHeading id="home-clock">{sections.offTheClock}</SectionHeading>
          <OffTheClock items={home.offTheClock} objects={roomObjects} />
        </section>

        <section aria-labelledby="home-education" className="mt-11">
          <SectionHeading id="home-education">{sections.education}</SectionHeading>
          {site.education.map((school) => (
            <HomeRow
              key={`${school.school}-${school.start}`}
              title={school.degree}
              meta={formatRange(school.start, school.end)}
              sub={`${school.school}, ${school.place}`}
            />
          ))}
        </section>
      </main>

      <footer className="mt-11 flex flex-wrap gap-2">
        {contact ? (
          <PillLink href={contact} variant="solid">
            {links.contact}
          </PillLink>
        ) : null}
        {resumeHref ? (
          <PillLink href={resumeHref}>
            {links.resume}
            <Download aria-hidden="true" />
          </PillLink>
        ) : null}
        {profiles.map((link) => (
          <PillLink key={link.label} href={link.href}>
            {link.label}
          </PillLink>
        ))}
      </footer>
    </div>
  );
}
