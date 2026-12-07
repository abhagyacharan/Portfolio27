import { create } from 'zustand';
import type { RoomLive } from '@/lib/live/types';

/**
 * The live data the room's objects draw (latest commit, bike tag, wall map, record), built on the
 * server by `roomLive()` and handed to LiveRoom, which puts it here so objects inside the canvas can
 * read it without prop drilling. Every field is optional: absent or null means the object draws its
 * static fallback.
 */
export type RoomLiveState = {
  live: RoomLive;
  setLive: (live: RoomLive) => void;
};

const EMPTY: RoomLive = {};

export const useRoomLive = create<RoomLiveState>()((set) => ({
  live: EMPTY,
  setLive: (live) => set({ live }),
}));

/** Back to the fallbacks (LiveRoom unmounting). */
export function resetRoomLive(): void {
  useRoomLive.setState({ live: EMPTY });
}
