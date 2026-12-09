import { HomeHero } from '@/components/site/home/HomeHero';
import { HomePath } from '@/components/site/home/HomePath';
import { HomeSplit } from '@/components/site/home/HomeSplit';
import { liveData } from '@/server/live';
import {
  getAbout,
  getFeaturedProjects,
  getMusic,
  getPages,
  getResumeHref,
  getRides,
  getSite,
} from '@/content';

/**
 * Home (phase 7 spec): the about page on the dashed grid. The first screen is two halves of one
 * idea (who I am, and the room to step into), then the path as a quiet timeline, then one
 * half-and-half block: selected projects beside off the clock. It renders inside SubpageShell's
 * `main`, so the header and footer are the layout's.
 */
export async function HomePage() {
  const site = getSite();
  const pages = getPages();
  const { home } = pages;
  const resumeHref = getResumeHref();
  const live = await liveData();
  return (
    <>
      <HomeHero
        site={site}
        aboutHeading={home.sections.about}
        aboutSource={getAbout().source}
        contact={{ href: site.links.email, label: pages.ui.links.contact }}
        resume={resumeHref ? { href: resumeHref, label: pages.ui.links.resume } : null}
        room={{ label: home.roomPrompt, note: home.roomNote }}
      />
      <HomePath
        heading={home.timeline.heading}
        education={site.education}
        work={site.work}
        copy={{ next: home.timeline.next, present: home.timeline.present }}
      />
      <HomeSplit
        projects={{
          heading: home.sections.projects,
          seeAll: home.sections.seeAllProjects,
          items: getFeaturedProjects(),
        }}
        clock={{
          heading: home.sections.offTheClock,
          ridesHeading: pages.moves.rides.heading,
          albumsHeading: home.sections.albums,
          seeAllMoves: home.sections.seeAllMoves,
          seeAllMusic: home.sections.seeAllMusic,
          rides: pages.moves.rides,
          music: pages.live.music,
          latestRides: getRides().slice(0, 2),
          albums: getMusic().slice(0, 3),
          track: live.liveTrack,
        }}
      />
    </>
  );
}
