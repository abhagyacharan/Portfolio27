'use client';

import { createContext, useCallback, useContext, type MouseEvent } from 'react';
import { isPlainClick } from './flip';

/** What the room stage offers the links that open it. */
export type RoomStageApi = {
  /** Zooms the room up from `origin` (its on-screen box) and sets the URL to /room. */
  open: (origin: HTMLElement | null) => void;
};

export const RoomStageContext = createContext<RoomStageApi | null>(null);

/**
 * The click handler for a link to /room: a plain click opens the room in place, zooming from
 * `origin` (default: the link itself). Modifier and middle clicks, and pages without the stage
 * (the 404 page), keep the link's own behaviour.
 */
export function useRoomTrigger(): (
  event: MouseEvent<HTMLElement>,
  origin?: HTMLElement | null,
) => void {
  const stage = useContext(RoomStageContext);
  return useCallback(
    (event: MouseEvent<HTMLElement>, origin?: HTMLElement | null) => {
      if (!stage || !isPlainClick(event)) return;
      event.preventDefault();
      stage.open(origin ?? event.currentTarget);
    },
    [stage],
  );
}
