import type { ReactNode } from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { SectionHeading } from '@/components/ui';
import type { RoomUi } from '@/content/schemas';
import type { RoomObjectId } from '@/lib/room/ids';
import type { RoomLive } from '@/lib/live/types';
import type { TerminalData } from '@/lib/terminal/types';
import { ROOM_ELEMENT_ID } from '@/lib/room/links';
import { LiveRoom } from '@/room/LiveRoom';
import { FocusFromUrl } from '@/room/panels/FocusFromUrl';
import { RoomStill } from '../RoomStill';

type RoomPreviewProps = {
  label: string;
  /** One or two sentences about the room, under its box. */
  intro: string;
  alt: string;
  linkLabel: string;
  copy: RoomUi;
  panels?: Partial<Record<RoomObjectId, ReactNode>>;
  terminal?: TerminalData;
  live?: RoomLive;
};

/**
 * The right side of the home grid (below the text on phones): the live room in its ink box, held
 * in view while the column scrolls on desktop, and a paper caption under it (which also keeps the
 * room from touching the ink footer).
 */
export function RoomPreview({
  label,
  intro,
  alt,
  linkLabel,
  copy,
  panels,
  terminal,
  live,
}: RoomPreviewProps) {
  return (
    <aside aria-label={label} className="flex min-w-0 flex-col rule-t desk:border-t-0 desk:rule-l">
      {/* The sticky room's containing block: it stops before the caption. */}
      <div className="desk:flex-1">
        <div
          id={ROOM_ELEMENT_ID}
          className="relative h-[70vh] min-h-[420px] scroll-mt-15 desk:sticky desk:top-16 desk:h-[calc(100dvh-4rem)] desk:min-h-[480px] desk:scroll-mt-16"
        >
          <LiveRoom
            copy={copy}
            panels={panels}
            terminal={terminal}
            live={live}
            className="absolute inset-0"
            still={
              <RoomStill
                alt={alt}
                sizes="(min-width: 1360px) 840px, (min-width: 900px) 62vw, calc(100vw - 40px)"
              />
            }
          >
            <FocusFromUrl scrollToId={ROOM_ELEMENT_ID} />
            <Link
              href="/room"
              className="absolute top-[22px] left-[22px] inline-flex min-h-11 items-center gap-2 rounded-pill glass px-[18px] text-sm font-medium whitespace-nowrap text-ink no-underline transition-colors duration-200 ease-out-soft hover:border-line-strong desk:hidden"
            >
              {linkLabel}
              <ArrowUpRight aria-hidden="true" className="size-4 text-teal" />
            </Link>
          </LiveRoom>
        </div>
      </div>
      <div className="p-6 rule-t desk:p-8">
        <SectionHeading as="h2" className="mb-3">
          {label}
        </SectionHeading>
        <p className="max-w-[52ch] type-body-s text-muted">{intro}</p>
      </div>
    </aside>
  );
}
