'use client';

import { useEffect, type MouseEvent, type ReactNode } from 'react';
import { RoomStill } from '@/components/site/RoomStill';
import type { RoomUi } from '@/content/schemas';
import type { RoomLive } from '@/lib/live/types';
import type { RoomObjectId } from '@/lib/room/ids';
import type { TerminalData } from '@/lib/terminal/types';
import { LiveRoom } from '../LiveRoom';
import { FocusFromUrl } from '../panels/FocusFromUrl';
import { useRoomStore } from '../store';
import { useTerminalStore } from '../terminal/store';
import { STILL_SIZES } from './preload';

/** What the room needs from the server, built once in the (site) layout. */
export type StageRoomData = {
  /** The room's name, for its sr-only heading (`pages.room.name`). */
  heading: string;
  /** The still's description (`pages.room.imageAlt`). */
  alt: string;
  /** "Back to the page" (`pages.home.roomBack`). */
  backLabel: string;
  copy: RoomUi;
  panels: Partial<Record<RoomObjectId, ReactNode>>;
  terminal: TerminalData;
  live: RoomLive;
};

type StageRoomProps = {
  room: StageRoomData;
  /** Where the back link goes without JS (or with a modifier key): the page under the room. */
  backHref: string;
  onBack: (event: MouseEvent<HTMLAnchorElement>) => void;
  onStillShown: () => void;
  /** The room is zooming out: put away the panel and the terminal first. */
  closing: boolean;
  /** Built ahead of time and not shown (or still zooming in): drawn once, then paused. */
  parked?: boolean;
};

/**
 * The live room inside the stage's layer. A module of its own so the stage can load it with
 * next/dynamic: the room's code (corner, hotspots, panels, terminal) stays off pages until the
 * room is wanted, while a direct load of /room still renders it on the server.
 */
export default function StageRoom({
  room,
  backHref,
  onBack,
  onStillShown,
  closing,
  parked = false,
}: StageRoomProps) {
  useEffect(() => {
    if (!closing) return;
    useRoomStore.getState().close();
    useTerminalStore.getState().hide();
  }, [closing]);

  return (
    <LiveRoom
      copy={room.copy}
      panels={room.panels}
      terminal={room.terminal}
      live={room.live}
      back={{ label: room.backLabel, href: backHref }}
      onBack={onBack}
      onStillShown={onStillShown}
      parked={parked}
      className="absolute inset-0"
      still={<RoomStill alt={room.alt} sizes={STILL_SIZES} preload />}
    >
      <FocusFromUrl />
    </LiveRoom>
  );
}
