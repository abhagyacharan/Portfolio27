import { Frame, Section } from '@/components/ui';
import { SiteFooter } from '@/components/site/SiteFooter';
import { SiteHeader } from '@/components/site/SiteHeader';
import { navLinks } from '@/components/site/SubpageShell';
import { HomeAbout } from '@/components/site/home/HomeAbout';
import { HomeEducation } from '@/components/site/home/HomeEducation';
import { HomeIntro } from '@/components/site/home/HomeIntro';
import { HomeOffTheClock } from '@/components/site/home/HomeOffTheClock';
import { HomeSelectedProjects } from '@/components/site/home/HomeSelectedProjects';
import { HomeWork } from '@/components/site/home/HomeWork';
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

// The record on the teaser can be live (Last.fm): rendered again at most once a minute (ADR 0013).
export const revalidate = 60;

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
        <HomeAbout heading={home.sections.about} source={getAbout().source} />
        <HomeWork
          heading={home.sections.work}
          work={site.work}
          resume={resumeHref ? { href: resumeHref, label: pages.ui.links.resume } : null}
        />
        <Section as="div">
          <RoomPrompt label={home.roomPrompt} />
        </Section>
        <HomeSelectedProjects
          heading={home.sections.projects}
          seeAll={home.sections.seeAllProjects}
          projects={getFeaturedProjects()}
        />
        <HomeOffTheClock
          heading={home.sections.offTheClock}
          ride={getRides()[0] ?? null}
          track={live.track}
          copy={{
            rides: pages.moves.rides,
            music: pages.live.music,
            seeAllMoves: home.sections.seeAllMoves,
            seeAllMusic: home.sections.seeAllMusic,
          }}
        />
        <HomeEducation heading={home.sections.education} education={site.education} />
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
