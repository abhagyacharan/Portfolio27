import Link from 'next/link';
import { ArrowRight, Download } from 'lucide-react';
import { Field, Frame, PillLink, Section, SectionHeading } from '@/components/ui';
import { SiteFooter } from '@/components/site/SiteFooter';
import { SiteHeader } from '@/components/site/SiteHeader';
import { navLinks } from '@/components/site/SubpageShell';
import { HomeIntro } from '@/components/site/home/HomeIntro';
import { HomeProjects } from '@/components/site/home/HomeProjects';
import { HomeRow } from '@/components/site/home/HomeRow';
import { HOME_MEASURE, HOME_PAD, HomeSection } from '@/components/site/home/HomeSection';
import { OffTheClock } from '@/components/site/home/OffTheClock';
import { RoomPrompt } from '@/room/RoomPrompt';
import { liveData } from '@/server/live';
import {
  getAbout,
  getFeaturedProjects,
  getNow,
  getPages,
  getResumeHref,
  getRides,
  getSite,
} from '@/content';
import { Mdx } from '@/content/Mdx';
import { formatRange } from '@/lib/dates';

// The record on the teaser can be live (Last.fm): rendered again at most once a minute (ADR 0013).
export const revalidate = 60;

const heading = 'mb-5';

/**
 * Home (phase 6 spec §3.2): the about page as one reading column on the dashed grid. Intro, the
 * story on the page's one blue field, work, the way into the room, then short teasers.
 */
export default async function Home() {
  const site = getSite();
  const pages = getPages();
  const { home } = pages;
  const resumeHref = getResumeHref();
  const live = await liveData();
  return (
    <Frame>
      <SiteHeader
        name={site.name}
        links={navLinks(pages)}
        menuLabels={pages.ui.menu}
        navLabel={pages.ui.nav.main}
      />
      <main id="main" className="flex flex-1 flex-col">
        <HomeIntro site={site} statusPrefix={home.statusPrefix} status={getNow().status} />

        <Section aria-labelledby="home-about" className="reveal">
          <Field pad="none" className={HOME_PAD}>
            <div className={HOME_MEASURE}>
              <SectionHeading id="home-about" className={heading}>
                {home.sections.about}
              </SectionHeading>
              <Mdx source={getAbout().source} />
            </div>
          </Field>
        </Section>

        <HomeSection labelledBy="home-work">
          <SectionHeading id="home-work" className={heading}>
            {home.sections.work}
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
          {resumeHref ? (
            <div className="mt-7">
              <PillLink href={resumeHref}>
                {pages.ui.links.resume}
                <Download aria-hidden="true" strokeWidth={1.75} />
              </PillLink>
            </div>
          ) : null}
        </HomeSection>

        <Section as="div" data-room-prompt="">
          <RoomPrompt label={home.roomPrompt} />
        </Section>

        <HomeSection labelledBy="home-projects">
          <SectionHeading
            id="home-projects"
            className={heading}
            aside={
              <Link
                href="/projects"
                className="group inline-flex min-h-11 items-center gap-1.5 text-[15px] text-ink no-underline underline-offset-4 hover:underline"
              >
                {home.sections.seeAllProjects}
                <ArrowRight
                  aria-hidden="true"
                  className="size-4 transition-transform duration-[350ms] ease-out-soft group-hover:translate-x-[3px]"
                />
              </Link>
            }
          >
            {home.sections.projects}
          </SectionHeading>
          <HomeProjects projects={getFeaturedProjects()} />
        </HomeSection>

        <HomeSection labelledBy="home-clock">
          <SectionHeading id="home-clock" className={heading}>
            {home.sections.offTheClock}
          </SectionHeading>
          <OffTheClock
            ride={getRides()[0] ?? null}
            track={live.track}
            copy={{
              rides: pages.moves.rides,
              music: pages.live.music,
              seeAllMoves: home.sections.seeAllMoves,
              seeAllMusic: home.sections.seeAllMusic,
            }}
          />
        </HomeSection>

        <HomeSection labelledBy="home-education">
          <SectionHeading id="home-education" className={heading}>
            {home.sections.education}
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
        </HomeSection>
      </main>
      <SiteFooter
        site={site}
        labels={pages.ui.links}
        navLabel={pages.ui.nav.elsewhere}
        resumeHref={resumeHref}
      />
    </Frame>
  );
}
