import { create } from 'zustand';
import type { RoomObjectId } from '@/lib/room/ids';

/**
 * Room state shared by the canvas and the HTML overlay (hotspots, hint, panel).
 * Frame callbacks read it with `useRoomStore.getState()` so they never re-render.
 */
export type RoomState = {
  /** The object whose panel is open. */
  active: RoomObjectId | null;
  /** The object under the pointer or focused hotspot. */
  hovered: RoomObjectId | null;
  /** The visitor has interacted with the room (hides the hint). */
  touched: boolean;
  /** The element to give focus back to when the panel closes. */
  opener: HTMLElement | null;
  open: (id: RoomObjectId, opener?: HTMLElement | null) => void;
  close: () => void;
  hover: (id: RoomObjectId | null) => void;
  touch: () => void;
};

export const useRoomStore = create<RoomState>()((set) => ({
  active: null,
  hovered: null,
  touched: false,
  opener: null,
  open: (id, opener) => set({ active: id, opener: opener ?? null, touched: true }),
  close: () => set((state) => (state.active === null ? state : { active: null })),
  hover: (id) => set((state) => (state.hovered === id ? state : { hovered: id })),
  touch: () => set((state) => (state.touched ? state : { touched: true })),
}));
