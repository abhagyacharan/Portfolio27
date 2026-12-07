import Link from 'next/link';
import { ArrowRight, Download } from 'lucide-react';
import { PillLink, SectionHeading } from '@/components/ui';
import type { Pages, Project, Site } from '@/content';
import { formatRange } from '@/lib/dates';
import { HomeIntro } from './HomeIntro';
import { HomeRow } from './HomeRow';
import { OffTheClock } from './OffTheClock';

type HomeColumnProps = {
  site: Site;
  home: Pages['home'];
  status: string;
  projects: Project[];
};

/** The home text column (PRD §4.1): everything a visitor needs, in plain HTML. */
export function HomeColumn({ site, home, status, projects }: HomeColumnProps) {
  const contact = site.email ? `mailto:${site.email}` : '/about';
  return (
    <div className="px-[22px] pt-11 pb-9 desk:overflow-y-auto desk:border-r desk:border-line desk:px-[52px] desk:pt-16 desk:pb-12">
      <HomeIntro site={site} statusPrefix={home.statusPrefix} status={status} />

      <main id="main">
        <section aria-labelledby="home-about" className="mt-11">
          <SectionHeading id="home-about">About</SectionHeading>
          <p className="text-ink-soft">{site.about}</p>
        </section>

        <section aria-labelledby="home-work" className="mt-11">
          <SectionHeading id="home-work">Work</SectionHeading>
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
                See all
                <ArrowRight aria-hidden="true" className="size-3" />
              </Link>
            }
          >
            Selected projects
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
          <SectionHeading id="home-clock">Off the clock</SectionHeading>
          <OffTheClock items={home.offTheClock} />
        </section>

        <section aria-labelledby="home-education" className="mt-11">
          <SectionHeading id="home-education">Education</SectionHeading>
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
        <PillLink href={contact} variant="solid">
          Get in touch
        </PillLink>
        <PillLink href={site.resume}>
          Résumé
          <Download aria-hidden="true" />
        </PillLink>
        <PillLink href={site.links.github}>GitHub</PillLink>
        <PillLink href={site.links.linkedin}>LinkedIn</PillLink>
        <PillLink href={site.links.x}>X</PillLink>
      </footer>
    </div>
  );
}
