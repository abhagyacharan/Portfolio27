import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { LatestCommit } from '@/components/live/LatestCommit';
import { Cell, Field, SectionHeading } from '@/components/ui';
import type { Pages, Project, Site } from '@/content';
import { formatRange } from '@/lib/dates';
import { isLiveHref } from '@/lib/links';
import type { Commit } from '@/lib/live/types';
import { HomeIntro } from './HomeIntro';
import { HomeRow } from './HomeRow';
import { HomeProjects } from './HomeProjects';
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
  /** The latest public commit (GitHub), shown under the projects; null hides it. */
  commit?: Commit | null;
  /** Words around live data (`live` in content/pages.json). */
  liveCopy: Pages['live'];
};

const heading = 'mb-5';

/**
 * The home text column (PRD §4.1): everything a visitor needs, in plain HTML, as a stack of
 * dashed cells. The about cell is the page's one blue field.
 */
export function HomeColumn({
  site,
  home,
  ui,
  resumeHref,
  status,
  projects,
  roomObjects,
  commit = null,
  liveCopy,
}: HomeColumnProps) {
  const { sections, links } = ui;
  const profiles = [
    { label: links.github, href: site.links.github },
    { label: links.linkedin, href: site.links.linkedin },
    { label: links.x, href: site.links.x },
  ].filter((link) => isLiveHref(link.href));
  return (
    <main id="main" className="flex min-w-0 flex-col divide-y divide-dashed divide-line">
      <HomeIntro
        site={site}
        statusPrefix={home.statusPrefix}
        status={status}
        contact={
          isLiveHref(site.links.email) ? { label: links.contact, href: site.links.email } : null
        }
        resume={resumeHref ? { label: links.resume, href: resumeHref } : null}
        profiles={profiles}
      />

      <Field as="section" aria-labelledby="home-about">
        <SectionHeading id="home-about" className={heading}>
          {sections.about}
        </SectionHeading>
        <p className="type-lede">{site.about}</p>
      </Field>

      <Cell as="section" aria-labelledby="home-work" className="reveal">
        <SectionHeading id="home-work" className={heading}>
          {sections.work}
        </SectionHeading>
        <ul>
          {site.work.map((job) => (
            <HomeRow
              key={`${job.org}-${job.start}`}
              title={`${job.role} · ${job.org}`}
              meta={formatRange(job.start, job.end)}
              sub={job.summary}
            />
          ))}
        </ul>
      </Cell>

      <Cell as="section" aria-labelledby="home-projects" className="reveal">
        <SectionHeading
          id="home-projects"
          className={heading}
          aside={
            <Link
              href="/projects"
              className="group inline-flex min-h-11 items-center gap-1.5 text-[15px] text-ink no-underline underline-offset-4 hover:underline"
            >
              {sections.seeAll}
              <ArrowRight
                aria-hidden="true"
                className="size-4 transition-transform duration-[350ms] ease-out-soft group-hover:translate-x-[3px]"
              />
            </Link>
          }
        >
          {sections.projects}
        </SectionHeading>
        <HomeProjects projects={projects} />
        <LatestCommit
          commit={commit}
          labels={liveCopy.github}
          className="mt-6 border-t border-dashed border-line pt-6"
        />
      </Cell>

      <Cell as="section" aria-labelledby="home-clock" className="reveal">
        <SectionHeading id="home-clock" className={heading}>
          {sections.offTheClock}
        </SectionHeading>
        <OffTheClock items={home.offTheClock} objects={roomObjects} />
      </Cell>

      <Cell as="section" aria-labelledby="home-education" className="reveal">
        <SectionHeading id="home-education" className={heading}>
          {sections.education}
        </SectionHeading>
        <ul>
          {site.education.map((school) => (
            <HomeRow
              key={`${school.school}-${school.start}`}
              title={school.degree}
              meta={formatRange(school.start, school.end)}
              sub={`${school.school}, ${school.place}`}
            />
          ))}
        </ul>
      </Cell>
    </main>
  );
}
