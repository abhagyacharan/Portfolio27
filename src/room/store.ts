import { create } from 'zustand';
import type { RoomObjectId } from '@/lib/room/ids';
import { nextLookOverride, type Look } from '@/lib/room/time-of-day';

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
  /** The look the visitor picked with the light toggle; null follows the clock. Not saved (D4). */
  look: Look | null;
  /** Auto → morning → day → evening → night → auto. */
  cycleLook: () => void;
  /** Minutes after midnight in Hyderabad; null until the clock has been read in the browser. */
  clock: number | null;
  setClock: (minutesOfDay: number) => void;
};

export const useRoomStore = create<RoomState>()((set) => ({
  active: null,
  hovered: null,
  touched: false,
  opener: null,
  open: (id, opener) => set({ active: id, opener: opener ?? null, touched: true }),
  close: () => set((state) => (state.active === null ? state : { active: null })),
  hover: (id) => set((state) => (state.hovered === id ? state : { hovered: id })),
  look: null,
  cycleLook: () => set((state) => ({ look: nextLookOverride(state.look) })),
  clock: null,
  setClock: (minutesOfDay) =>
    set((state) => (state.clock === minutesOfDay ? state : { clock: minutesOfDay })),
}));
