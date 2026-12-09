import { HomeHero } from '@/components/site/home/HomeHero';
import { Section } from '@/components/ui';
import { RoomPrompt } from '@/room/RoomPrompt';
import { HomePath } from '@/components/site/home/HomePath';
import { HomeSplit } from '@/components/site/home/HomeSplit';
import { liveData } from '@/server/live';
import {
  getAbout,
  getFeaturedProjects,
  getPages,
  getResumeHref,
  getRides,
  getSite,
} from '@/content';

/**
 * Home (phase 7 spec): the about page on the dashed grid. The first screen is who I am (name, about,
 * links) with the room card at its foot, then the path on the blue field, then one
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
      {/* The first screen on desktop: who I am fills it, the room card sits at its foot. */}
      <div className="desk:flex desk:min-h-[calc(100svh-64px)] desk:flex-col">
        <HomeHero
          site={site}
          aboutHeading={home.sections.about}
          stackHeading={home.sections.stack}
          aboutSource={getAbout().source}
          contact={{ href: site.links.email, label: pages.ui.links.contact }}
          resume={resumeHref ? { href: resumeHref, label: pages.ui.links.resume } : null}
          className="desk:flex desk:flex-1 desk:flex-col"
        />
        <RoomPrompt label={home.roomPrompt} note={home.roomNote} />
      </div>
      {/* Breathing room between the room card and the path. */}
      <Section as="div" aria-hidden="true" className="h-16 desk:h-24" />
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
          albums: live.albums.slice(0, 3),
          track: live.liveTrack,
        }}
      />
    </>
  );
}
