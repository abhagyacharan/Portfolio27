'use client';

import { useLayoutEffect, useMemo } from 'react';
import { useThree } from '@react-three/fiber';
import { TorusGeometry, type Material } from 'three';
import { pathStart } from '@/lib/live/strava';
import { WALL_MAP_BOX } from '@/lib/live/types';
import { cylinderGeometry, planeGeometry, sharedGeometry, sphereGeometry } from '../geometries';
import { useRoomLive } from '../live';
import { COLORS, mat } from '../materials';
import { Box, Cylinder } from '../primitives';
import { canvasTexture, fontFamilyFromVar, lazy, redrawCanvasTexture } from '../textures';

/*
 * The Moves corner (opens Moves): a bike leaning on the back wall, running shoes on the floor and
 * a framed route map above. Clickable: Room.tsx wraps it in <Interactive id="bike">, so
 * everything here is in LOCAL coordinates around the origin on the back wall's surface (registry
 * `bike`); +z points into the room. Footprint: x -1.65..1.65, y 0..4.4, z 0..0.9.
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
  [0.12, 0.78, COLORS.red],
  [0.72, 0.24, COLORS.yellow],
  [0.9, 0.5, COLORS.red],
  [0.2, 0.3, COLORS.yellow],
];

/** Land, parks, water and streets: the same under decorative and live routes. */
function drawMapBase(x: CanvasRenderingContext2D, w: number, h: number) {
  // land
  x.fillStyle = COLORS.wallCap;
  x.fillRect(0, 0, w, h);
  // parks
  x.fillStyle = COLORS.leafDark;
  x.globalAlpha = 0.45;
  for (const [px, py, pw, ph] of [
    [0.04, 0.08, 0.1, 0.14],
    [0.62, 0.78, 0.16, 0.12],
    [0.84, 0.14, 0.1, 0.18],
    [0.3, 0.68, 0.08, 0.1],
  ])
    x.fillRect(px * w, py * h, pw * w, ph * h);
  x.globalAlpha = 1;
  // a lake and a river
  x.fillStyle = COLORS.blue;
  x.globalAlpha = 0.35;
  x.beginPath();
  x.ellipse(0.5 * w, 0.55 * h, 0.07 * w, 0.09 * h, 0.4, 0, 7);
  x.fill();
  x.strokeStyle = COLORS.blue;
  x.lineWidth = 12;
  x.beginPath();
  x.moveTo(0, 0.92 * h);
  x.bezierCurveTo(0.3 * w, 0.82 * h, 0.55 * w, 1.02 * h, w, 0.86 * h);
  x.stroke();
  x.globalAlpha = 1;
  // streets: a loose grid, then a few main roads
  x.strokeStyle = 'rgba(232,225,214,.13)';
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
  x.strokeStyle = 'rgba(232,225,214,.3)';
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

/** Strokes the current path as a route: a soft glow under a dashed teal line. */
function strokeRoute(x: CanvasRenderingContext2D, path?: Path2D) {
  x.setLineDash([]);
  x.strokeStyle = 'rgba(46,230,197,.22)';
  x.lineWidth = 14;
  if (path) x.stroke(path);
  else x.stroke();
  x.setLineDash([16, 10]);
  x.strokeStyle = COLORS.teal;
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
    x.fillStyle = 'rgba(232,225,214,.7)';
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
    const colour = pins.length % 2 === 0 ? COLORS.red : COLORS.yellow;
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

/* --- the bike tag --- */

const TAG_W = 0.46;
const TAG_H = 0.18;
const TAG_PX = 384;
const TAG_PY = Math.round((TAG_PX * TAG_H) / TAG_W);

const monoFamily = () => fontFamilyFromVar('--font-jetbrains-mono', 'ui-monospace, monospace');

/** A paper race number: thin border, the text as large as fits. */
const drawTag =
  (text: string, family: string) => (x: CanvasRenderingContext2D, w: number, h: number) => {
    x.fillStyle = COLORS.paper;
    x.fillRect(0, 0, w, h);
    x.strokeStyle = COLORS.black;
    x.lineWidth = 4;
    x.strokeRect(8, 8, w - 16, h - 16);
    // zip-tie holes in the top corners
    x.fillStyle = COLORS.black;
    for (const hx of [22, w - 22]) {
      x.beginPath();
      x.arc(hx, 22, 4, 0, Math.PI * 2);
      x.fill();
    }
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    let size = 48;
    x.font = `700 ${size}px ${family}`;
    while (size > 16 && x.measureText(text).width > w - 48) {
      size -= 2;
      x.font = `700 ${size}px ${family}`;
    }
    x.fillText(text, w / 2, h / 2 + 4);
  };

const tagTexture = lazy(() => canvasTexture(TAG_PX, TAG_PY, drawTag('', monoFamily())));

/**
 * The tag zip-tied under the top tube, showing e.g. "312 km this year". Drawn when the text
 * changes (and once more when the mono font has loaded), never per frame; absent without data.
 */
function BikeTag({ text }: { text: string }) {
  const invalidate = useThree((state) => state.invalidate);
  const paper = mat('#ffffff', { map: tagTexture(), roughness: 0.85 });
  const tie = mat(COLORS.black, { roughness: 0.6 });

  useLayoutEffect(() => {
    let cancelled = false;
    const family = monoFamily();
    redrawCanvasTexture(tagTexture(), drawTag(text, family));
    invalidate();
    document.fonts
      .load(`700 48px ${family}`)
      .catch(() => [])
      .then(() => {
        if (cancelled) return;
        redrawCanvasTexture(tagTexture(), drawTag(text, family));
        invalidate();
      });
    return () => {
      cancelled = true;
    };
  }, [text, invalidate]);

  const x = 0.08;
  const top = 1.3;
  return (
    <group position={[x, top - TAG_H / 2, 0.05]} rotation={[0, 0, -0.04]}>
      <mesh geometry={planeGeometry(TAG_W, TAG_H)} material={paper} />
      {[-TAG_W / 2 + 0.03, TAG_W / 2 - 0.03].map((tx) => (
        <Box
          key={tx}
          size={[0.012, 0.07, 0.012]}
          at={[tx, TAG_H / 2 - 0.03, -0.01]}
          material={tie}
          castShadow={false}
        />
      ))}
    </group>
  );
}

/* --- the bike --- */

/** Bike outline in its own plane (x along the bike, front wheel at +x; y up; floor at y = 0). */
const WHEEL_R = 0.55;
const TIRE = 0.04;
const AXLE_Y = WHEEL_R + TIRE;
const REAR: Pt = [-0.93, AXLE_Y];
const FRONT: Pt = [0.93, AXLE_Y];
const BB: Pt = [-0.22, 0.46];
const SEAT: Pt = [-0.46, 1.36];
const HEAD_TOP: Pt = [0.56, 1.37];
const HEAD_BOTTOM: Pt = [0.65, 1.13];
const STAY_TOP: Pt = [-0.44, 1.29];
const POST_TOP: Pt = [-0.52, 1.6];
const STEM_TOP: Pt = [0.53, 1.55];

type Tube = { key: string; position: [number, number, number]; angle: number; length: number };

/** A tube between two points of the outline, as a y-axis cylinder's placement. */
function tube(key: string, a: Pt, b: Pt): Tube {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  return {
    key,
    position: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0],
    angle: Math.atan2(dy, dx) - Math.PI / 2,
    length: Math.round(Math.hypot(dx, dy) * 1000) / 1000,
  };
}

const FRAME: readonly (Tube & { radius: number })[] = [
  { ...tube('top', SEAT, HEAD_TOP), radius: 0.032 },
  { ...tube('down', HEAD_BOTTOM, BB), radius: 0.036 },
  { ...tube('seat', BB, SEAT), radius: 0.032 },
  { ...tube('head', HEAD_TOP, HEAD_BOTTOM), radius: 0.04 },
  { ...tube('chainstay', BB, REAR), radius: 0.022 },
  { ...tube('seatstay', STAY_TOP, REAR), radius: 0.02 },
];

const PARTS: readonly (Tube & { radius: number })[] = [
  { ...tube('fork', HEAD_BOTTOM, FRONT), radius: 0.024 },
  { ...tube('post', SEAT, POST_TOP), radius: 0.02 },
  { ...tube('stem', HEAD_TOP, STEM_TOP), radius: 0.022 },
];

const SPOKES = [0, 1, 2, 3, 4, 5];

const tireGeometry = () =>
  sharedGeometry('bike:tire', () => new TorusGeometry(WHEEL_R, TIRE, 6, 36));
const rimGeometry = () =>
  sharedGeometry('bike:rim', () => new TorusGeometry(WHEEL_R - 0.05, 0.014, 4, 36));

function Tubes({ tubes, material }: { tubes: typeof FRAME; material: Material }) {
  return tubes.map(({ key, position, angle, length, radius }) => (
    <mesh
      key={key}
      geometry={cylinderGeometry(radius, radius, length, 8)}
      material={material}
      position={position}
      rotation={[0, 0, angle]}
      castShadow
    />
  ));
}

function Wheel({ at }: { at: Pt }) {
  const rubber = mat(COLORS.black, { roughness: 0.8 });
  const steel = mat(COLORS.cream, { roughness: 0.35, metalness: 0.6 });
  return (
    <group position={[at[0], at[1], 0]}>
      <mesh geometry={tireGeometry()} material={rubber} castShadow />
      <mesh geometry={rimGeometry()} material={steel} />
      {SPOKES.map((i) => (
        <mesh
          key={i}
          geometry={cylinderGeometry(0.006, 0.006, 2 * (WHEEL_R - 0.05), 4)}
          material={steel}
          rotation={[0, 0, (i * Math.PI) / SPOKES.length]}
        />
      ))}
      <Cylinder
        top={0.04}
        bottom={0.04}
        height={0.1}
        segments={10}
        at={[0, -0.05, 0]}
        rotation={[Math.PI / 2, 0, 0]}
        material={steel}
        castShadow={false}
      />
    </group>
  );
}

function Bike({ tag }: { tag: string | null }) {
  const paint = mat(COLORS.red, { roughness: 0.4 });
  const dark = mat(COLORS.black, { roughness: 0.6 });
  const steel = mat(COLORS.cream, { roughness: 0.35, metalness: 0.6 });
  return (
    // Leaning: the top tips back towards the wall, pivoting on the tyres' contact line.
    <group position={[0.02, 0, 0.44]} rotation={[-0.1, 0, 0]}>
      <Wheel at={REAR} />
      <Wheel at={FRONT} />
      <Tubes tubes={FRAME} material={paint} />
      <Tubes tubes={PARTS} material={steel} />
      {/* saddle */}
      <Box size={[0.34, 0.06, 0.13]} at={[POST_TOP[0] - 0.03, POST_TOP[1], 0]} material={dark} />
      {/* handlebar, turned towards the wall */}
      <group position={[STEM_TOP[0] + 0.06, STEM_TOP[1] + 0.02, 0]} rotation={[0, 0.6, 0]}>
        <mesh
          geometry={cylinderGeometry(0.018, 0.018, 0.62, 8)}
          material={steel}
          rotation={[Math.PI / 2, 0, 0]}
        />
        {[-0.26, 0.26].map((gz) => (
          <mesh
            key={gz}
            geometry={cylinderGeometry(0.026, 0.026, 0.12, 8)}
            material={dark}
            position={[0, 0, gz]}
            rotation={[Math.PI / 2, 0, 0]}
          />
        ))}
      </group>
      <Box
        size={[0.1, 0.04, 0.05]}
        at={[STEM_TOP[0] + 0.03, STEM_TOP[1] - 0.01, 0]}
        material={steel}
        castShadow={false}
      />
      {/* chainring and crank on the room side */}
      <Cylinder
        top={0.13}
        bottom={0.13}
        height={0.02}
        segments={18}
        at={[BB[0], BB[1] - 0.01, 0.05]}
        rotation={[Math.PI / 2, 0, 0]}
        material={steel}
        castShadow={false}
      />
      <Box
        size={[0.04, 0.3, 0.025]}
        at={[BB[0], BB[1] - 0.22, 0.08]}
        rotation={[0, 0, 0.5]}
        material={dark}
        castShadow={false}
      />
      {tag ? <BikeTag text={tag} /> : null}
    </group>
  );
}

/* --- running shoes --- */

function Shoe({ position, rotationY }: { position: [number, number, number]; rotationY: number }) {
  const upper = mat(COLORS.orange, { roughness: 0.75 });
  const sole = mat(COLORS.paper, { roughness: 0.8 });
  const lining = mat(COLORS.black);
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
 * Bike leaning on the wall, running shoes on the floor, framed route map with pins above. With
 * live Strava data (useRoomLive) the map shows the trimmed recent routes and the bike carries a
 * tag with this year's ride distance; without it, the decorative routes and no tag.
 */
export function MovesCorner() {
  const frame = mat(COLORS.woodDark, { roughness: 0.7 });
  const map = mat('#ffffff', { map: mapTexture(), roughness: 0.9 });
  const needle = mat(COLORS.cream, { roughness: 0.4, metalness: 0.5 });

  const mapPaths = useRoomLive((state) => state.live.mapPaths);
  const tag = useRoomLive((state) => state.live.bikeTag) || null;
  const paths = mapPaths && mapPaths.length > 0 ? mapPaths : null;
  useMapTexture(paths);
  const pins = useMemo(() => (paths ? livePins(paths) : PINS), [paths]);

  return (
    <group>
      {/* the map, framed, above the bike */}
      <Box
        size={[MAP_W + 0.12, MAP_H + 0.12, 0.05]}
        at={[0, MAP_Y - MAP_H / 2 - 0.06, 0.025]}
        material={frame}
        castShadow={false}
      />
      <mesh geometry={planeGeometry(MAP_W, MAP_H)} material={map} position={[0, MAP_Y, 0.052]} />
      {pins.map(([px, py, colour]) => {
        const at: [number, number, number] = [
          (px - 0.5) * MAP_W,
          MAP_Y + (0.5 - py) * MAP_H,
          0.052,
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
              geometry={sphereGeometry(0.04, 10, 8)}
              material={mat(colour, { roughness: 0.4 })}
              position={[0, 0, 0.07]}
            />
          </group>
        );
      })}

      <Bike tag={tag} />

      <Shoe position={[-1.22, 0, 0.64]} rotationY={-0.15} />
      <Shoe position={[-1.12, 0, 0.82]} rotationY={0.05} />
    </group>
  );
}
