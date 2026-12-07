import type { Vec3 } from '@/lib/room/camera';
import type { RoomObjectId } from '@/lib/room/ids';

/**
 * Per-frame values shared between the canvas and the HTML overlay that are not React state
 * (writing them must not re-render anything). No three.js here, so the overlay can import it.
 */
export const roomRuntime = {
  /** Hotspot buttons, registered by the overlay; the canvas writes their transforms. */
  hotspots: {} as Partial<Record<RoomObjectId, HTMLElement | null>>,
  /** Hover lift of each object, 0 to 1 (eased); moves the hotspot with the object. */
  lift: { shelf: 0, records: 0, bike: 0, desk: 0, corkboard: 0 } as Record<RoomObjectId, number>,
  /** Centre of each object's real geometry, measured by `<Interactive>` on mount. */
  focus: {} as Partial<Record<RoomObjectId, Vec3>>,
  /** Size of the open panel in CSS px (0 when closed), measured by the overlay. */
  panel: { width: 0, height: 0 },
  /** Asks the canvas for a frame (set by the canvas while mounted; needed for on-demand rendering). */
  invalidate: null as (() => void) | null,
  /** True while the overlay gives focus back to the opener (that focus is not a hover). */
  restoringFocus: false,
};
