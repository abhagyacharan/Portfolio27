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
 *   point. So a clickable object component (GamingDesk, Motorcycle, RecordPlayer, Shelf,
 *   Corkboard) renders its meshes in LOCAL coordinates around that origin (like the prototype's
 *   `g` groups) and does not add its own `<Interactive>` or pointer handlers.
 * - Decor components (Road, WallMap, Props) are not wrapped; they render in WORLD coordinates.
 *   Their anchor points are in `DECOR` and `ROAD` below.
 * - Build from `Box` / `RoundedBox` / `Cylinder` / `SoftShadow` (primitives.tsx), `mat()` and
 *   `COLORS` (materials.ts, the Signal palette; no hex in object files), shared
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
   * is missing. Projected from `anchor` with the resting camera (projectToCanvas at 1600×1000;
   * registry.test.ts checks it); re-check when the still is re-shot.
   */
  still: StillPoint;
};

const ZOOM = { desktop: 1.6, phone: 1.35 } as const;

/**
 * Half the room's width and depth: the floor spans x and z from -ROOM_HALF to ROOM_HALF (8.4 units,
 * down from 10 in phase 6). The room's walls are on the -x and -z sides; +x and +z are open.
 */
export const ROOM_HALF = 4.2;

/**
 * The one-lane road beside the room, outside its open front (z > ROOM_HALF), on its own lower
 * plinth. The lane runs along x and the plinth spans the room's whole width, from the outer face of
 * the left wall to the right edge of the floor, so it neither stops short nor pokes past either
 * end. World units: the room's floor is y 0 and its base ends at z ROOM_HALF; the road's surface is
 * a little lower.
 */
export const ROAD = {
  /** The plinth under the verges, kerbs and road: x and z ranges, top and bottom. */
  plinth: {
    x0: -ROOM_HALF - 0.16,
    x1: ROOM_HALF,
    z0: ROOM_HALF,
    z1: ROOM_HALF + 3.1,
    top: -0.3,
    bottom: -0.85,
  },
  /** The asphalt strip: z range (the lane runs along x). */
  lane: { z0: ROOM_HALF + 0.65, z1: ROOM_HALF + 2.65 },
  /** Height of the road surface. */
  surface: -0.27,
} as const;

export const ROOM_OBJECTS: Record<RoomObjectId, RoomObject> = {
  // Left wall, front: the shelf, a brick-built F1 car on top.
  shelf: {
    id: 'shelf',
    copyKey: 'shelf',
    panel: 'shelf',
    position: [-3.75, 0, 2.45],
    footprint: [0.8, 4.6, 2.1],
    anchor: [-3.7, 4.95, 2.45],
    focus: [-3.75, 2.2, 2.45],
    focusZoom: ZOOM,
    still: { x: 30.6, y: 28.6 },
  },
  // Left wall, under the window: record cabinet, turntable and two speakers.
  records: {
    id: 'records',
    copyKey: 'records',
    panel: 'records',
    position: [-3.6, 0, -1.15],
    footprint: [1.1, 1.3, 4.1],
    anchor: [-3.55, 1.85, -0.65],
    focus: [-3.6, 0.7, -1.15],
    focusZoom: ZOOM,
    still: { x: 40.8, y: 39.9 },
  },
  // Outside, on the road along the room's front: the motorcycle (Moves), a helmet on its seat.
  // The origin is on the road surface in the middle of the lane; the bike points along +x.
  bike: {
    id: 'bike',
    copyKey: 'bike',
    panel: 'bike',
    position: [2.4, ROAD.surface, (ROAD.lane.z0 + ROAD.lane.z1) / 2],
    footprint: [3.1, 1.8, 0.9],
    anchor: [3.2, 1.05, 5.8],
    focus: [2.4, 0.45, 5.85],
    focusZoom: { desktop: 2.1, phone: 1.75 },
    still: { x: 41.8, y: 79.2 },
  },
  // Back wall, middle: the desk with its chair in front.
  desk: {
    id: 'desk',
    copyKey: 'desk',
    panel: 'desk',
    position: [0.5, 0, -3.2],
    footprint: [3.4, 2.7, 3.4],
    anchor: [0.7, 3.4, -3.55],
    focus: [0.5, 1.6, -2.8],
    focusZoom: ZOOM,
    still: { x: 63.4, y: 34.0 },
  },
  // Back wall, right: corkboard with notes. The origin is on the wall surface.
  corkboard: {
    id: 'corkboard',
    copyKey: 'corkboard',
    panel: 'corkboard',
    position: [3.1, 0, -ROOM_HALF + 0.03],
    footprint: [1.9, 1.4, 0.15],
    anchor: [3.1, 4.3, -4.0],
    focus: [3.1, 3.2, -4.1],
    focusZoom: ZOOM,
    still: { x: 72.4, y: 33.5 },
  },
};

/** The objects in Tab order (the room's reading order, left to right on screen). */
export const ROOM_OBJECT_LIST: readonly RoomObject[] = ROOM_OBJECT_IDS.map(
  (id) => ROOM_OBJECTS[id],
);

/**
 * Anchor points for decor (not clickable), in world coordinates.
 * - wallMap: the framed route map on the back wall, left of the desk (its origin is on the wall
 *   surface, at floor height; +z points into the room). The running shoes sit below it.
 */
export const DECOR = {
  wallMap: [-2.7, 0, -ROOM_HALF + 0.03] as Vec3,
} as const;
