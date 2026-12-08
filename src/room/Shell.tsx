'use client';

import { useLayoutEffect } from 'react';
import { useThree } from '@react-three/fiber';
import { MeshBasicMaterial } from 'three';
import {
  PRESETS,
  copyLook,
  hyderabadClock,
  lookAt,
  resolveLook,
  type LookPreset,
} from '@/lib/room/time-of-day';
import { planeGeometry } from './geometries';
import { COLORS, mat } from './materials';
import { Box, RoundedBox } from './primitives';
import { ROOM_HALF } from './registry';
import { useRoomStore, type RoomState } from './store';
import { canvasTexture, lazy, rand, redrawCanvasTexture } from './textures';

/* Textures, drawn once in the browser. */

/** The floor: pale paper tiles, eight to a side (a quiet nod to the site's box grid). */
const TILES = 8;
const floorTexture = lazy(() =>
  canvasTexture(1024, 1024, (x, w, h) => {
    x.fillStyle = COLORS.paperAlt;
    x.fillRect(0, 0, w, h);
    const step = w / TILES;
    x.fillStyle = COLORS.line;
    for (let i = 0; i <= TILES; i++) {
      x.fillRect(Math.round(i * step) - 1, 0, 2, h);
      x.fillRect(0, Math.round(i * step) - 1, w, 2);
    }
  }),
);

/** The walls: paper, a shade darker towards the floor (soft, baked occlusion). */
const wallTexture = lazy(() =>
  canvasTexture(4, 256, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, COLORS.paper);
    g.addColorStop(0.7, COLORS.paper);
    g.addColorStop(1, COLORS.paperSunk);
    x.fillStyle = g;
    x.fillRect(0, 0, w, h);
  }),
);

/* The window's sky follows the look (see src/lib/room/time-of-day.ts). Its stars and skyline are
   placed once, so a redraw only changes colours, the moon and the sun. */

/** The window's centre along the left wall (z): above the record cabinet. */
const WINDOW_Z = -1.15;

const SKY_WIDTH = 256;
const SKY_HEIGHT = 220;
/** Where the prototype drew the moon, as fractions of the sky, and its radius in px. */
const MOON = { x: 0.28, y: 0.3, radius: 16, alpha: 0.92 };

const skyShapes = lazy(() => {
  const w = SKY_WIDTH;
  const h = SKY_HEIGHT;
  const stars = Array.from({ length: 40 }, () => ({
    x: rand(0, w),
    y: rand(h * 0.35, h),
    alpha: rand(0.2, 0.8),
  }));
  const buildings: { x: number; width: number; height: number }[] = [];
  let px = 0;
  while (px < w) {
    const bw = rand(14, 30);
    buildings.push({ x: px, width: bw - 2, height: rand(20, 70) });
    px += bw;
  }
  return { stars, buildings };
});

const rgb = (hex: number) => `${(hex >> 16) & 255},${(hex >> 8) & 255},${hex & 255}`;

const drawSky = (look: LookPreset) => (x: CanvasRenderingContext2D, w: number, h: number) => {
  const { stars, buildings } = skyShapes();
  const g = x.createLinearGradient(w, 0, 0, h);
  g.addColorStop(0, `rgb(${rgb(look.skyTop)})`);
  g.addColorStop(0.45, `rgb(${rgb(look.skyMid)})`);
  g.addColorStop(1, `rgb(${rgb(look.skyHorizon)})`);
  x.fillStyle = g;
  x.fillRect(0, 0, w, h);
  if (look.stars > 0.01) {
    for (const star of stars) {
      x.fillStyle = `rgba(255,255,255,${star.alpha * look.stars})`;
      x.fillRect(star.x, star.y, 1.5, 1.5);
    }
  }
  if (look.moon > 0.01) {
    x.fillStyle = `rgba(255,255,255,${MOON.alpha * look.moon})`;
    x.beginPath();
    x.arc(w * MOON.x, h * MOON.y, MOON.radius, 0, 7);
    x.fill();
  }
  if (look.sun > 0.01) {
    // A soft halo, then the disc.
    const sx = w * look.sunX;
    const sy = h * look.sunY;
    const color = rgb(look.sunColor);
    const halo = x.createRadialGradient(sx, sy, look.sunRadius * 0.6, sx, sy, look.sunRadius * 3.2);
    halo.addColorStop(0, `rgba(${color},${0.55 * look.sun})`);
    halo.addColorStop(1, `rgba(${color},0)`);
    x.fillStyle = halo;
    x.fillRect(0, 0, w, h);
    x.fillStyle = `rgba(${color},${0.95 * look.sun})`;
    x.beginPath();
    x.arc(sx, sy, look.sunRadius, 0, 7);
    x.fill();
  }
  x.fillStyle = `rgb(${rgb(look.skyline)})`;
  for (const b of buildings) x.fillRect(b.x, h - b.height, b.width, b.height);
};

const skyTexture = lazy(() => canvasTexture(SKY_WIDTH, SKY_HEIGHT, drawSky(PRESETS.night)));

const SKY_COLORS = ['skyTop', 'skyMid', 'skyHorizon', 'skyline', 'sunColor'] as const;
const SKY_NUMBERS = ['stars', 'moon', 'sun', 'sunX', 'sunY', 'sunRadius'] as const;

/** True when the sky differs by more than `colorStep` (0–255 per channel) or `numberStep`. */
function skyMoved(a: LookPreset, b: LookPreset, colorStep: number, numberStep: number): boolean {
  for (const key of SKY_COLORS) {
    const x = a[key];
    const y = b[key];
    if (
      Math.abs(((x >> 16) & 255) - ((y >> 16) & 255)) > colorStep ||
      Math.abs(((x >> 8) & 255) - ((y >> 8) & 255)) > colorStep ||
      Math.abs((x & 255) - (y & 255)) > colorStep
    ) {
      return true;
    }
  }
  for (const key of SKY_NUMBERS) if (Math.abs(a[key] - b[key]) > numberStep) return true;
  return false;
}

/**
 * The sky in the window, redrawn into the same texture when the look changes: at once when the
 * visitor picks a look or a blend ends, about once a minute during a clock blend (only once it has
 * moved by more than a shade), and never per frame.
 */
function Sky() {
  const invalidate = useThree((state) => state.invalidate);

  useLayoutEffect(() => {
    const next = copyLook(PRESETS.night);
    const drawn = copyLook(PRESETS.night);
    let first = true;
    const update = (state: RoomState) => {
      const minutes = state.clock ?? hyderabadClock(new Date()).minutesOfDay;
      resolveLook(state.look, minutes, next);
      const blending = state.look === null && lookAt(minutes).blend > 0;
      if (!first && !skyMoved(next, drawn, blending ? 2 : 0, blending ? 0.02 : 0)) return;
      first = false;
      Object.assign(drawn, next);
      redrawCanvasTexture(skyTexture(), drawSky(drawn));
      invalidate();
    };
    update(useRoomStore.getState());
    return useRoomStore.subscribe((state, previous) => {
      if (state.look !== previous.look || state.clock !== previous.clock) update(state);
    });
  }, [invalidate]);

  return (
    <mesh
      geometry={planeGeometry(2.4, 2.0)}
      material={skyMaterial()}
      rotation={[0, Math.PI / 2, 0]}
      position={[-ROOM_HALF + 0.015, 3.45, WINDOW_Z]}
    />
  );
}

const skyMaterial = lazy(() => new MeshBasicMaterial({ map: skyTexture(), toneMapped: false }));

/**
 * Floor, the diorama's plinth, two paper walls with ink caps (the cut, as in a section drawing)
 * and skirting, and the window with its sky.
 */
export function Shell() {
  const floor = mat('#ffffff', { map: floorTexture(), roughness: 0.95 });
  const wall = mat('#ffffff', { map: wallTexture(), roughness: 0.95 });
  const slab = mat(COLORS.paperSunk, { roughness: 0.9 });
  const base = mat(COLORS.field, { roughness: 0.8 });
  const cap = mat(COLORS.ink, { roughness: 0.7 });
  const skirting = mat(COLORS.paper, { roughness: 0.8 });
  const frame = mat(COLORS.inkSoft, { roughness: 0.55 });
  const sill = mat(COLORS.paper, { roughness: 0.7 });

  const H = ROOM_HALF;
  const W = WINDOW_Z;
  return (
    <group>
      <Box
        size={[2 * H, 0.3, 2 * H]}
        at={[0, -0.3, 0]}
        material={[slab, slab, floor, slab, slab, slab]}
      />
      <Box size={[2 * H + 0.16, 0.55, 2 * H + 0.16]} at={[-0.08, -0.85, -0.08]} material={base} />

      <Box
        size={[2 * H + 0.16, 6, 0.16]}
        at={[-0.08, 0, -H - 0.08]}
        material={wall}
        castShadow={false}
      />
      <Box size={[0.16, 6, 2 * H]} at={[-H - 0.08, 0, 0]} material={wall} castShadow={false} />
      <Box
        size={[2 * H + 0.16, 0.04, 0.16]}
        at={[-0.08, 6, -H - 0.08]}
        material={cap}
        castShadow={false}
      />
      <Box size={[0.16, 0.04, 2 * H]} at={[-H - 0.08, 6, 0]} material={cap} castShadow={false} />
      <Box
        size={[2 * H, 0.14, 0.03]}
        at={[0, 0, -H + 0.015]}
        material={skirting}
        castShadow={false}
      />
      <Box
        size={[0.03, 0.14, 2 * H]}
        at={[-H + 0.015, 0, 0]}
        material={skirting}
        castShadow={false}
      />

      {/* Window on the left wall: the sky follows the time in Hyderabad. A slim ink frame with
          one mullion and one transom, and a paper sill. */}
      <Sky />
      <Box size={[0.1, 0.08, 2.56]} at={[-H + 0.04, 2.37, W]} material={frame} castShadow={false} />
      <Box size={[0.1, 0.08, 2.56]} at={[-H + 0.04, 4.45, W]} material={frame} castShadow={false} />
      <Box
        size={[0.1, 2.16, 0.08]}
        at={[-H + 0.04, 2.37, W - 1.24]}
        material={frame}
        castShadow={false}
      />
      <Box
        size={[0.1, 2.16, 0.08]}
        at={[-H + 0.04, 2.37, W + 1.24]}
        material={frame}
        castShadow={false}
      />
      <Box size={[0.05, 2.0, 0.04]} at={[-H + 0.03, 2.45, W]} material={frame} castShadow={false} />
      <Box size={[0.05, 0.04, 2.4]} at={[-H + 0.03, 3.42, W]} material={frame} castShadow={false} />
      <RoundedBox
        size={[0.26, 0.06, 2.76]}
        at={[-H + 0.12, 2.31, W]}
        radius={0.02}
        material={sill}
      />
    </group>
  );
}
