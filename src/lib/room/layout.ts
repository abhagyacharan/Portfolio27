/**
 * Sizes shared by the room's HTML overlay and the camera rig, so the camera knows how much of
 * the canvas the panel covers. The panel component uses the same numbers.
 */
export const ROOM_LAYOUT = {
  /** Below this window width the site uses its phone layout (Tailwind `desk` breakpoint). */
  deskBreakpoint: 900,
  /** Desktop side panel width and its gap to the room's edges (CSS px). */
  panelWidth: 420,
  panelGap: 20,
  /** Phone bottom sheet: at most this share of the room's height. */
  sheetRatio: 0.64,
} as const;

/** True when the window is in the phone layout. */
export function isPhoneWidth(windowWidth: number): boolean {
  return windowWidth < ROOM_LAYOUT.deskBreakpoint;
}
