import { HomeAbout } from '@/components/site/home/HomeAbout';
import { HomeEducation } from '@/components/site/home/HomeEducation';
import { HomeIntro } from '@/components/site/home/HomeIntro';
import { HomeOffTheClock } from '@/components/site/home/HomeOffTheClock';
import { HomeSelectedProjects } from '@/components/site/home/HomeSelectedProjects';
import { HomeWork } from '@/components/site/home/HomeWork';
import { Section } from '@/components/ui';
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

/**
 * Home (phase 6 spec §3.2): the about page as one reading column on the dashed grid. Intro, the
 * story on the page's one blue field, work, the way into the room, then short teasers. It renders
 * inside SubpageShell's `main`, so the header and footer are the layout's.
 */
export async function HomePage() {
  const site = getSite();
  const pages = getPages();
  const { home } = pages;
  const resumeHref = getResumeHref();
  const live = await liveData();
  return (
    <>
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
    </>
  );
}
