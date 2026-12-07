import { create } from 'zustand';

/** Whether the room terminal is open, and what to give focus back to when it closes. */
export type TerminalState = {
  open: boolean;
  /** The element that opened it (the launcher, or whatever had focus when `/` was pressed). */
  opener: HTMLElement | null;
  show: (opener?: HTMLElement | null) => void;
  hide: () => void;
};

export const useTerminalStore = create<TerminalState>()((set) => ({
  open: false,
  opener: null,
  show: (opener) => set({ open: true, opener: opener ?? null }),
  hide: () => set((state) => (state.open ? { open: false } : state)),
}));
