import { Frame, Section } from '@/components/ui';
import { SiteFooter } from '@/components/site/SiteFooter';
import { SiteHeader } from '@/components/site/SiteHeader';
import { navLinks } from '@/components/site/SubpageShell';
import { HomeColumn } from '@/components/site/home/HomeColumn';
import { RoomPreview } from '@/components/site/home/RoomPreview';
import { roomPanels } from '@/room/panels/panels';
import { terminalData } from '@/room/terminal/data';
import { liveData } from '@/server/live';
import { roomLive } from '@/server/room-live';
import { getFeaturedProjects, getNow, getPages, getResumeHref, getSite } from '@/content';

// Live data in the room and the column: rendered again at most once a minute (ADR 0013).
export const revalidate = 60;

/** Home (PRD §4.1): the text column beside the live room, on the dashed grid. */
export default async function Home() {
  const site = getSite();
  const pages = getPages();
  const resumeHref = getResumeHref();
  const live = await liveData();
  return (
    <Frame>
      <SiteHeader
        name={site.name}
        links={navLinks(pages)}
        room={{ href: '/room', label: pages.home.roomLink }}
        menuLabels={pages.ui.menu}
        navLabel={pages.ui.nav.main}
      />
      <Section
        as="div"
        rules="none"
        className="flex-1 desk:grid desk:grid-cols-[clamp(360px,34vw,440px)_minmax(0,1fr)]"
      >
        <HomeColumn
          site={site}
          home={pages.home}
          ui={pages.ui}
          resumeHref={resumeHref}
          status={getNow().status}
          projects={getFeaturedProjects()}
          roomObjects={pages.roomUi.objects}
          commit={live.commits[0] ?? null}
          liveCopy={pages.live}
        />
        <RoomPreview
          label={pages.room.name}
          intro={pages.room.intro}
          alt={pages.room.imageAlt}
          linkLabel={pages.home.roomLink}
          copy={pages.roomUi}
          panels={roomPanels(live)}
          terminal={terminalData(live)}
          live={await roomLive()}
        />
      </Section>
      <SiteFooter
        site={site}
        labels={pages.ui.links}
        navLabel={pages.ui.nav.elsewhere}
        resumeHref={resumeHref}
      />
    </Frame>
  );
}
