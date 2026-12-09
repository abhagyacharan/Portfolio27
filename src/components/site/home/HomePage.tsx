import { HomeAbout, HomePath } from '@/components/site/home/HomeAbout';
import { HomeIntro } from '@/components/site/home/HomeIntro';
import { HomeSplit } from '@/components/site/home/HomeSplit';
import { RoomPrompt } from '@/room/RoomPrompt';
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
 * Home (phase 7 spec): the about page as one reading column on the dashed grid. Intro, the story
 * on the page's one blue field, the way into the room right under it, the path as a timeline, then
 * one half-and-half block: selected projects beside off the clock. It renders inside SubpageShell's `main`, so the header
 * and footer are the layout's.
 */
export async function HomePage() {
  const site = getSite();
  const pages = getPages();
  const { home } = pages;
  const resumeHref = getResumeHref();
  const live = await liveData();
  return (
    <>
      {/* The first screen on desktop: name, about and the way into the room fill the window under
          the 64px header (the room card takes what is left), so the path starts below the fold. */}
      <div className="desk:flex desk:min-h-[calc(100svh-64px)] desk:flex-col">
        <HomeIntro site={site} />
        <HomeAbout
          heading={home.sections.about}
          source={getAbout().source}
          contact={{ href: site.links.email, label: pages.ui.links.contact }}
          resume={resumeHref ? { href: resumeHref, label: pages.ui.links.resume } : null}
        />
        <RoomPrompt label={home.roomPrompt} note={home.roomNote} />
      </div>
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
