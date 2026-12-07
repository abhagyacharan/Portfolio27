import type { ReactNode } from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import type { RoomUi } from '@/content/schemas';
import type { RoomObjectId } from '@/lib/room/ids';
import { ROOM_ELEMENT_ID } from '@/lib/room/links';
import { LiveRoom } from '@/room/LiveRoom';
import { FocusFromUrl } from '@/room/panels/FocusFromUrl';
import { RoomStill } from '../RoomStill';

type RoomPreviewProps = {
  label: string;
  alt: string;
  linkLabel: string;
  copy: RoomUi;
  panels?: Partial<Record<RoomObjectId, ReactNode>>;
};

/** Right side of the home page (below the text on phones): the live room and a link to /room. */
export function RoomPreview({ label, alt, linkLabel, copy, panels }: RoomPreviewProps) {
  return (
    <aside
      aria-label={label}
      id={ROOM_ELEMENT_ID}
      className="relative h-[70vh] min-h-[420px] overflow-hidden border-t border-line bg-bg desk:h-auto desk:min-h-0 desk:border-t-0"
    >
      <LiveRoom
        copy={copy}
        panels={panels}
        className="absolute inset-0"
        still={<RoomStill alt={alt} sizes="(min-width: 900px) calc(100vw - 500px), 100vw" />}
      >
        <FocusFromUrl scrollToId={ROOM_ELEMENT_ID} />
        <Link
          href="/room"
          className="absolute top-[22px] left-[22px] inline-flex min-h-11 items-center gap-2 rounded-pill glass px-[18px] text-sm font-medium whitespace-nowrap text-ink no-underline transition-colors duration-200 ease-out-soft hover:border-line-strong"
        >
          {linkLabel}
          <ArrowUpRight aria-hidden="true" className="size-4 text-teal" />
        </Link>
      </LiveRoom>
    </aside>
  );
}
