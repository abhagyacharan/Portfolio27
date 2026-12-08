import { SubpageShell } from '@/components/site/SubpageShell';
import { getPages, getResumeHref, getSite } from '@/content';
import { roomPanels } from '@/room/panels/panels';
import { RoomStage } from '@/room/stage/RoomStage';
import { terminalData } from '@/room/terminal/data';
import { liveData } from '@/server/live';
import { roomLive } from '@/server/room-live';

// The room (on every page, ADR 0017) shows live data: rendered again at most once a minute
// (ADR 0013).
export const revalidate = 60;

/**
 * Every page shares this layout: the frame with the header and footer, and the room stage over
 * it, which opens the room in place from any page (and starts open at /room).
 */
export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const pages = getPages();
  const live = await liveData();
  return (
    <RoomStage
      room={{
        heading: pages.room.name,
        alt: pages.room.imageAlt,
        backLabel: pages.home.roomBack,
        copy: pages.roomUi,
        panels: roomPanels(live),
        terminal: terminalData(live),
        live: await roomLive(),
      }}
    >
      <SubpageShell site={getSite()} pages={pages} resumeHref={getResumeHref()}>
        {children}
      </SubpageShell>
    </RoomStage>
  );
}
