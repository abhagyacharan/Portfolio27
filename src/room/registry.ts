import { ROOM_OBJECT_IDS, type RoomObjectId } from '@/lib/room/ids';
import type { Vec3 } from '@/lib/room/camera';
import type { StillPoint } from '@/lib/room/still';

export { ROOM_OBJECT_IDS, type RoomObjectId };

/**
 * The clickable objects in the room. Plain data (no three.js), so the HTML overlay can use it
 * without loading the 3D code.
 *
 * ## Convention for object components (src/room/objects/*.tsx)
 *
 * - `Room.tsx` wraps each clickable object in `<Interactive id>`, which places the group at
 *   `position` below and handles hover lift, tint, pointer cursor, clicks and the camera focus
 *   point. So a clickable object component (GamingDesk, MovesCorner, RecordPlayer, Shelf,
 *   Corkboard) renders its meshes in LOCAL coordinates around that origin (like the prototype's
 *   `g` groups) and does not add its own `<Interactive>` or pointer handlers.
 * - Decor components (Helmet, Props) are not wrapped; they render in WORLD coordinates. Their
 *   anchor points are in `DECOR` below.
 * - Build from `Box` / `Cylinder` (primitives.tsx), `mat()` and `COLORS` (materials.ts), shared
 *   geometries (geometries.ts) and `canvasTexture()` (textures.ts). Animate with
 *   `useAmbientFrame` (ambient.ts), which stands still with reduced motion. Never allocate inside
 *   a frame callback.
 * - Make textures and one-off three.js objects once: module level through `lazy()` (textures.ts),
 *   or a ref. The React Compiler lint (react-hooks/immutability) rejects mutating values returned
 *   by hooks (useMemo, useState, useThree), so animate through a ref (`ref.current.rotation.y`)
 *   or the frame callback's `state`, and read three objects in effects with `useThree(s => s.get)`.
 * - Materials that glow on their own (screens, lamp shade, RGB strip) should be MeshBasicMaterial
 *   or be marked with `keepEmissive()` so the hover tint leaves them alone.
 * - Keep each object inside its footprint so hotspots and the camera framing stay right. If an
 *   object outgrows it, say so in the report; the registry is changed in one place.
 */
export type RoomObject = {
  id: RoomObjectId;
  /** Key into `roomUi.objects` in content/pages.json (label, physical name, where line, page). */
  copyKey: RoomObjectId;
  /** Which panel opens (key into the `panels` prop of the live room). */
  panel: RoomObjectId;
  /** World position of the object's group (its local origin). */
  position: Vec3;
  /** Rough footprint of the object, for reference: [width x, height y, depth z] in world units. */
  footprint: Vec3;
  /** World point the hotspot button sits on. */
  anchor: Vec3;
  /**
   * World point the camera centres on when the object opens. `<Interactive>` replaces it with
   * the centre of the real geometry once mounted; this is the fallback.
   */
  focus: Vec3;
  /** Camera zoom when the object is open. */
  focusZoom: { desktop: number; phone: number };
  /**
   * Where the hotspot sits on the still (public/room-preview.png), in percent. Used when WebGL
   * is missing. Projected from `anchor` with the resting camera; re-check when the still is
   * re-shot.
   */
  still: StillPoint;
};

const ZOOM = { desktop: 1.6, phone: 1.35 } as const;

export const ROOM_OBJECTS: Record<RoomObjectId, RoomObject> = {
  // Left wall, front: the prototype's shelf.
  shelf: {
    id: 'shelf',
    copyKey: 'shelf',
    panel: 'shelf',
    position: [-4.55, 0, 2.7],
    footprint: [0.8, 4.4, 2.1],
    anchor: [-4.5, 4.95, 2.7],
    focus: [-4.55, 2.2, 2.7],
    focusZoom: ZOOM,
    still: { x: 24.7, y: 27.1 },
  },
  // Left wall, under the window: record cabinet, turntable and two speakers.
  records: {
    id: 'records',
    copyKey: 'records',
    panel: 'records',
    position: [-4.4, 0, -1],
    footprint: [1.1, 1.3, 4.1],
    anchor: [-4.35, 1.85, -1.5],
    focus: [-4.4, 0.7, -1],
    focusZoom: ZOOM,
    still: { x: 40.0, y: 36.5 },
  },
  // Back wall, left: bike leaning on the wall, shoes on the floor, route map above
  // (the prototype's polaroid spot). The origin is on the wall surface, z grows into the room.
  bike: {
    id: 'bike',
    copyKey: 'bike',
    panel: 'bike',
    position: [-2.6, 0, -4.97],
    footprint: [3.3, 4.4, 0.9],
    anchor: [-2.6, 4.3, -4.8],
    focus: [-2.6, 2.2, -4.6],
    focusZoom: ZOOM,
    still: { x: 57.7, y: 15.4 },
  },
  // Back wall, middle: the gaming desk with its chair in front.
  desk: {
    id: 'desk',
    copyKey: 'desk',
    panel: 'desk',
    position: [1, 0, -4],
    footprint: [3.4, 2.7, 3.4],
    anchor: [1.2, 3.4, -4.35],
    focus: [1, 1.6, -3.6],
    focusZoom: ZOOM,
    still: { x: 69.5, y: 33.8 },
  },
  // Back wall, right: corkboard with sticky notes. The origin is on the wall surface.
  corkboard: {
    id: 'corkboard',
    copyKey: 'corkboard',
    panel: 'corkboard',
    position: [3.6, 0, -4.97],
    footprint: [1.9, 1.4, 0.15],
    anchor: [3.6, 4.3, -4.8],
    focus: [3.6, 3.2, -4.9],
    focusZoom: ZOOM,
    still: { x: 79.5, y: 33.3 },
  },
};

/** The objects in Tab order (the room's reading order, left to right on screen). */
export const ROOM_OBJECT_LIST: readonly RoomObject[] = ROOM_OBJECT_IDS.map(
  (id) => ROOM_OBJECTS[id],
);

/**
 * Anchor points for decor (not clickable), in world coordinates.
 * - helmet: centre of the wall holder, on the back wall above the desk, right of the neon sign
 *   (the sign spans x 0 to 2.4 at y 4.3 to 4.9; the corkboard starts at x 2.65 below y 3.9).
 * - neon: centre of the "hello, world" sign (drawn by the shell).
 */
export const DECOR = {
  helmet: [2.75, 4.45, -4.97] as Vec3,
  neon: [1.2, 4.6, -4.97] as Vec3,
} as const;
