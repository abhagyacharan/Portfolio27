import type { Metadata } from 'next';
import { AccentTitle } from '@/components/site/AccentTitle';
import { RoomStill } from '@/components/site/RoomStill';
import { SubpageShell } from '@/components/site/SubpageShell';
import { Cell, Cells, Section } from '@/components/ui';
import { getPages, getResumeHref, getSite } from '@/content';
import { LiveRoom } from '@/room/LiveRoom';
import { FocusFromUrl } from '@/room/panels/FocusFromUrl';
import { roomPanels } from '@/room/panels/panels';
import { terminalData } from '@/room/terminal/data';
import { liveData } from '@/server/live';
import { roomLive } from '@/server/room-live';

// Live data in the room: rendered again at most once a minute (ADR 0013).
export const revalidate = 60;

export function generateMetadata(): Metadata {
  const page = getPages().room;
  return { title: page.name, description: page.intro };
}

/**
 * The full room on the site chrome: the room fills the frame under the header (its own ink box),
 * then a paper row with the title and intro keeps it from touching the ink footer.
 */
export default async function RoomPage() {
  const pages = getPages();
  const page = pages.room;
  const live = await liveData();
  return (
    <SubpageShell site={getSite()} pages={pages} resumeHref={getResumeHref()}>
      <Section className="h-[calc(100dvh-3.75rem)] min-h-[520px] desk:h-[calc(100dvh-4rem)]">
        <LiveRoom
          copy={pages.roomUi}
          panels={roomPanels(live)}
          terminal={terminalData(live)}
          live={await roomLive()}
          className="absolute inset-0"
          still={
            <RoomStill alt={page.imageAlt} sizes="(min-width: 1360px) 1280px, 100vw" preload />
          }
        >
          <FocusFromUrl />
        </LiveRoom>
      </Section>
      <Section>
        <Cells cols="wide">
          <Cell pad="lg">
            <h1 className="type-headline">
              <AccentTitle title={page.title} />
            </h1>
          </Cell>
          <Cell pad="lg" className="flex items-end">
            <p className="type-body text-muted">{page.intro}</p>
          </Cell>
        </Cells>
      </Section>
    </SubpageShell>
  );
}
