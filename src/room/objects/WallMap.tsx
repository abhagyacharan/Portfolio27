'use client';

import { useLayoutEffect, useMemo } from 'react';
import { useThree } from '@react-three/fiber';
import { pathStart } from '@/lib/live/strava';
import { WALL_MAP_BOX } from '@/lib/live/types';
import { cylinderGeometry, planeGeometry, sphereGeometry } from '../geometries';
import { useRoomLive } from '../live';
import { COLORS, mat, metal } from '../materials';
import { Box, SoftShadow } from '../primitives';
import { DECOR } from '../registry';
import { canvasTexture, lazy, redrawCanvasTexture } from '../textures';

/*
 * The framed route map on the back wall and a pair of running shoes on the floor below it. Decor,
 * not clickable (the motorcycle outside opens Moves): WORLD coordinates around DECOR.wallMap, the
 * origin on the back wall's surface at floor height; +z points into the room.
 */

/* --- the map --- */

const MAP_W = 2.24;
const MAP_H = 1.38;
const MAP_Y = 3.22; // centre of the map plane

type Pt = readonly [number, number];

/** Routes in map coordinates (0..1, origin top left): the fallback without live Strava routes. */
const ROUTES: readonly (readonly Pt[])[] = [
  [
    [0.12, 0.78],
    [0.2, 0.62],
    [0.33, 0.58],
    [0.42, 0.44],
    [0.55, 0.42],
    [0.6, 0.3],
    [0.72, 0.24],
  ],
  [
    [0.47, 0.86],
    [0.56, 0.72],
    [0.7, 0.68],
    [0.8, 0.55],
    [0.9, 0.5],
  ],
  [
    [0.2, 0.3],
    [0.28, 0.2],
    [0.4, 0.17],
    [0.46, 0.26],
    [0.38, 0.33],
    [0.27, 0.36],
    [0.2, 0.3],
  ],
];

/** Pins at the decorative routes' starts and ends: [x, y, colour]. */
const PINS: readonly (readonly [number, number, string])[] = [
  [0.12, 0.78, COLORS.ink],
  [0.72, 0.24, COLORS.field],
  [0.9, 0.5, COLORS.ink],
  [0.2, 0.3, COLORS.field],
];

/** Land, parks, water and streets: the same under decorative and live routes. */
function drawMapBase(x: CanvasRenderingContext2D, w: number, h: number) {
  // land
  x.fillStyle = COLORS.paper;
  x.fillRect(0, 0, w, h);
  // parks
  x.fillStyle = COLORS.paperSunk;
  for (const [px, py, pw, ph] of [
    [0.04, 0.08, 0.1, 0.14],
    [0.62, 0.78, 0.16, 0.12],
    [0.84, 0.14, 0.1, 0.18],
    [0.3, 0.68, 0.08, 0.1],
  ])
    x.fillRect(px * w, py * h, pw * w, ph * h);
  // a lake and a river
  x.fillStyle = COLORS.fieldTint;
  x.beginPath();
  x.ellipse(0.5 * w, 0.55 * h, 0.07 * w, 0.09 * h, 0.4, 0, 7);
  x.fill();
  x.strokeStyle = COLORS.fieldTint;
  x.lineWidth = 12;
  x.beginPath();
  x.moveTo(0, 0.92 * h);
  x.bezierCurveTo(0.3 * w, 0.82 * h, 0.55 * w, 1.02 * h, w, 0.86 * h);
  x.stroke();
  // streets: a loose grid, then a few main roads
  x.strokeStyle = COLORS.line;
  x.lineWidth = 2;
  for (let i = 1; i < 16; i++) {
    x.beginPath();
    x.moveTo((i / 16) * w + Math.sin(i) * 8, 0);
    x.lineTo((i / 16) * w - Math.cos(i) * 10, h);
    x.stroke();
  }
  for (let i = 1; i < 10; i++) {
    x.beginPath();
    x.moveTo(0, (i / 10) * h + Math.cos(i) * 6);
    x.lineTo(w, (i / 10) * h - Math.sin(i * 2) * 8);
    x.stroke();
  }
  x.strokeStyle = COLORS.lineStrong;
  x.lineWidth = 5;
  x.beginPath();
  x.moveTo(0, 0.4 * h);
  x.quadraticCurveTo(0.5 * w, 0.32 * h, w, 0.62 * h);
  x.moveTo(0.36 * w, 0);
  x.quadraticCurveTo(0.42 * w, 0.5 * h, 0.3 * w, h);
  x.moveTo(0.66 * w, 0);
  x.lineTo(0.78 * w, h);
  x.stroke();
}

/** Strokes the current path as a route: a pale halo under a dashed blue line. */
function strokeRoute(x: CanvasRenderingContext2D, path?: Path2D) {
  x.setLineDash([]);
  x.strokeStyle = COLORS.fieldMist;
  x.lineWidth = 16;
  if (path) x.stroke(path);
  else x.stroke();
  x.setLineDash([18, 10]);
  x.strokeStyle = COLORS.field;
  x.lineWidth = 6;
  if (path) x.stroke(path);
  else x.stroke();
}

/**
 * The whole map. `paths` are live routes from Strava, already trimmed and projected on the server
 * into WALL_MAP_BOX, which is this canvas's size; null draws the decorative routes.
 */
const drawMap =
  (paths: readonly string[] | null) => (x: CanvasRenderingContext2D, w: number, h: number) => {
    drawMapBase(x, w, h);
    x.lineCap = 'round';
    x.lineJoin = 'round';
    if (paths) {
      for (const d of paths) strokeRoute(x, new Path2D(d));
    } else {
      for (const route of ROUTES) {
        x.beginPath();
        route.forEach(([rx, ry], i) =>
          i === 0 ? x.moveTo(rx * w, ry * h) : x.lineTo(rx * w, ry * h),
        );
        strokeRoute(x);
      }
    }
    x.setLineDash([]);
    // north arrow and scale bar (the "5 km" only belongs to the decorative routes)
    x.fillStyle = COLORS.ink;
    x.beginPath();
    x.moveTo(w - 34, 22);
    x.lineTo(w - 44, 50);
    x.lineTo(w - 24, 50);
    x.fill();
    x.fillRect(24, h - 30, 90, 5);
    if (!paths) {
      x.font = '600 18px ui-monospace, monospace';
      x.fillText('5 km', 24, h - 38);
    }
  };

const mapTexture = lazy(() =>
  canvasTexture(WALL_MAP_BOX.width, WALL_MAP_BOX.height, drawMap(null)),
);

/** The map texture is shared, so remember what it shows and redraw only when that changes. */
let mapDrawnFor = '';

/** Pins on the live routes: at the (trimmed) start of the newest few, as map fractions. */
function livePins(paths: readonly string[]): (readonly [number, number, string])[] {
  const pins: (readonly [number, number, string])[] = [];
  for (const d of paths) {
    if (pins.length === PINS.length) break;
    const start = pathStart(d);
    if (!start) continue;
    const colour = pins.length % 2 === 0 ? COLORS.ink : COLORS.field;
    pins.push([start[0] / WALL_MAP_BOX.width, start[1] / WALL_MAP_BOX.height, colour]);
  }
  return pins;
}

/** Keeps the map texture in step with the live routes (or the decoration without them). */
function useMapTexture(paths: readonly string[] | null) {
  const invalidate = useThree((state) => state.invalidate);
  useLayoutEffect(() => {
    const key = paths ? paths.join('|') : '';
    if (key === mapDrawnFor) return;
    mapDrawnFor = key;
    redrawCanvasTexture(mapTexture(), drawMap(paths));
    invalidate();
  }, [paths, invalidate]);
}

/* --- running shoes --- */

function Shoe({ position, rotationY }: { position: [number, number, number]; rotationY: number }) {
  const upper = mat(COLORS.field, { roughness: 0.75 });
  const sole = mat(COLORS.paper, { roughness: 0.8 });
  const lining = mat(COLORS.ink);
  // Along local +x is the toe. A low dome for the toe box, a taller one for the heel.
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <Box size={[0.5, 0.04, 0.15]} at={[0, 0, 0]} material={sole} />
      <mesh
        geometry={sphereGeometry(0.5, 12, 8)}
        material={upper}
        position={[0.02, 0.045, 0]}
        scale={[0.46, 0.17, 0.16]}
        castShadow
      />
      <mesh
        geometry={sphereGeometry(0.5, 12, 8)}
        material={upper}
        position={[-0.12, 0.045, 0]}
        scale={[0.27, 0.27, 0.165]}
        castShadow
      />
      <mesh
        geometry={sphereGeometry(0.5, 12, 8)}
        material={lining}
        position={[-0.14, 0.17, 0]}
        scale={[0.13, 0.03, 0.1]}
      />
      {[0.0, 0.05, 0.1].map((lx) => (
        <Box
          key={lx}
          size={[0.018, 0.012, 0.09]}
          at={[lx - 0.06, 0.15 - lx * 0.55, 0]}
          material={sole}
          castShadow={false}
        />
      ))}
    </group>
  );
}

/**
 * The framed map with pins and the running shoes. With live Strava data (useRoomLive) the map
 * shows the trimmed recent routes; without it, the decorative routes.
 */
export function WallMap() {
  const frame = mat(COLORS.ink, { roughness: 0.6 });
  const map = mat('#ffffff', { map: mapTexture(), roughness: 0.9 });
  const needle = metal();

  const mapPaths = useRoomLive((state) => state.live.mapPaths);
  const paths = mapPaths && mapPaths.length > 0 ? mapPaths : null;
  useMapTexture(paths);
  const pins = useMemo(() => (paths ? livePins(paths) : PINS), [paths]);

  return (
    <group position={DECOR.wallMap}>
      <Box
        size={[MAP_W + 0.08, MAP_H + 0.08, 0.04]}
        at={[0, MAP_Y - MAP_H / 2 - 0.04, 0.02]}
        material={frame}
        castShadow={false}
      />
      <mesh geometry={planeGeometry(MAP_W, MAP_H)} material={map} position={[0, MAP_Y, 0.042]} />
      {pins.map(([px, py, colour]) => {
        const at: [number, number, number] = [
          (px - 0.5) * MAP_W,
          MAP_Y + (0.5 - py) * MAP_H,
          0.042,
        ];
        return (
          <group key={`${px}:${py}`} position={at}>
            <mesh
              geometry={cylinderGeometry(0.006, 0.006, 0.06, 4)}
              material={needle}
              position={[0, 0, 0.03]}
              rotation={[Math.PI / 2, 0, 0]}
            />
            <mesh
              geometry={sphereGeometry(0.04, 12, 8)}
              material={mat(colour, { roughness: 0.4 })}
              position={[0, 0, 0.07]}
            />
          </group>
        );
      })}

      <SoftShadow at={[0.85, 0, 0.72]} size={[0.75, 0.6]} opacity={0.16} />
      <Shoe position={[0.75, 0, 0.62]} rotationY={-0.15} />
      <Shoe position={[0.86, 0, 0.82]} rotationY={0.05} />
    </group>
  );
}
