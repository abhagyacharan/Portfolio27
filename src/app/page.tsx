import { Frame, Section } from '@/components/ui';
import { SiteFooter } from '@/components/site/SiteFooter';
import { SiteHeader } from '@/components/site/SiteHeader';
import { navLinks } from '@/components/site/SubpageShell';
import { HomeColumn } from '@/components/site/home/HomeColumn';
import { RoomPreview } from '@/components/site/home/RoomPreview';
import { roomPanels } from '@/room/panels/panels';
import { terminalData } from '@/room/terminal/data';
import { getFeaturedProjects, getNow, getPages, getResumeHref, getSite } from '@/content';

/** Home (PRD §4.1): the text column beside the live room, on the dashed grid. */
export default function Home() {
  const site = getSite();
  const pages = getPages();
  const resumeHref = getResumeHref();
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
        />
        <RoomPreview
          label={pages.room.name}
          intro={pages.room.intro}
          alt={pages.room.imageAlt}
          linkLabel={pages.home.roomLink}
          copy={pages.roomUi}
          panels={roomPanels()}
          terminal={terminalData()}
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
