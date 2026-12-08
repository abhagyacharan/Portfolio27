import { ViewTransition } from 'react';
import type { Metadata, Viewport } from 'next';
import { RoomStill } from '@/components/site/RoomStill';
import { getPages } from '@/content';
import { LiveRoom } from '@/room/LiveRoom';
import { FocusFromUrl } from '@/room/panels/FocusFromUrl';
import { roomPanels } from '@/room/panels/panels';
import { ROOM_STAGE, ROOM_STAGE_SHARE } from '@/room/RoomPrompt';
import { terminalData } from '@/room/terminal/data';
import { liveData } from '@/server/live';
import { roomLive } from '@/server/room-live';

// Live data in the room: rendered again at most once a minute (ADR 0013).
export const revalidate = 60;

export function generateMetadata(): Metadata {
  const page = getPages().room;
  return { title: page.name, description: page.intro };
}

// The room runs edge to edge, under the notch too; its overlays keep to the safe area.
export const viewport: Viewport = { viewportFit: 'cover' };

/**
 * The room, full-screen: no site header, footer or frame, only the room and its overlays (the way
 * back, clock, light and terminal at the top right). The home page's room prompt opens into it
 * (both carry the ROOM_STAGE view-transition name, see RoomPrompt).
 */
export default async function RoomPage() {
  const pages = getPages();
  const page = pages.room;
  const live = await liveData();
  return (
    <ViewTransition name={ROOM_STAGE} share={ROOM_STAGE_SHARE} default="none">
      <main id="main" className="fixed inset-0 overflow-hidden">
        <h1 className="sr-only">{page.name}</h1>
        <LiveRoom
          copy={pages.roomUi}
          panels={roomPanels(live)}
          terminal={terminalData(live)}
          live={await roomLive()}
          back={{ label: pages.home.roomBack, href: '/' }}
          className="absolute inset-0"
          still={<RoomStill alt={page.imageAlt} sizes="100vw" preload />}
        >
          <FocusFromUrl />
        </LiveRoom>
      </main>
    </ViewTransition>
  );
}
