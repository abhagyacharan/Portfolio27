'use client';

import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import { AdditiveBlending, MeshBasicMaterial, type Mesh } from 'three';
import {
  PRESETS,
  copyLook,
  hyderabadClock,
  lookAt,
  resolveLook,
  type LookPreset,
} from '@/lib/room/time-of-day';
import { useAmbientFrame } from './ambient';
import { planeGeometry } from './geometries';
import { COLORS, mat } from './materials';
import { Box } from './primitives';
import { DECOR } from './registry';
import { useRoomStore, type RoomState } from './store';
import { canvasTexture, lazy, rand, redrawCanvasTexture } from './textures';

/* Textures, drawn once in the browser (as in the prototype). */

const floorTexture = lazy(() =>
  canvasTexture(512, 512, (x, w, h) => {
    x.fillStyle = COLORS.floor;
    x.fillRect(0, 0, w, h);
    for (let i = 0; i < 8; i++) {
      x.fillStyle = `rgba(255,255,255,${rand(0, 0.025)})`;
      x.fillRect(i * 64, 0, 64, h);
      x.fillStyle = 'rgba(0,0,0,.35)';
      x.fillRect(i * 64, 0, 2, h);
      x.fillRect(i * 64, rand(0, h), 64, 2);
    }
  }),
);

/* The window's sky follows the look (see src/lib/room/time-of-day.ts). Its stars and skyline are
   placed once, so a redraw only changes colours, the moon and the sun. */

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
      position={[-4.985, 3.45, -1]}
    />
  );
}

const NEON_TEXT = 'hello, world';
const drawNeon = (family: string) => (x: CanvasRenderingContext2D, w: number, h: number) => {
  x.font = `italic 96px ${family}`;
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.shadowColor = COLORS.teal;
  x.shadowBlur = 28;
  x.fillStyle = '#9ff8e8';
  x.fillText(NEON_TEXT, w / 2, h / 2);
  x.shadowBlur = 8;
  x.fillText(NEON_TEXT, w / 2, h / 2);
};
// The site no longer loads a serif web font (Signal, ADR 0012); the neon uses the system serif.
const serifFamily = () => 'Georgia, "Times New Roman", serif';
const neonTexture = lazy(() => canvasTexture(640, 160, drawNeon(serifFamily())));

const skyMaterial = lazy(() => new MeshBasicMaterial({ map: skyTexture(), toneMapped: false }));

/** The "hello, world" neon above the desk. Flickers now and then (not with reduced motion). */
function Neon() {
  const mesh = useRef<Mesh>(null);
  const invalidate = useThree((state) => state.invalidate);
  // One material per mounted sign: its opacity animates.
  const material = useMemo(
    () =>
      new MeshBasicMaterial({
        map: neonTexture(),
        transparent: true,
        blending: AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
        opacity: 0.92,
      }),
    [],
  );

  useEffect(() => () => material.dispose(), [material]);

  // Redraw once the serif is ready (a no-op for system fonts, kept in case a web font returns).
  useEffect(() => {
    let cancelled = false;
    const family = serifFamily();
    document.fonts
      .load(`italic 96px ${family}`)
      .catch(() => [])
      .then(() => {
        if (cancelled) return;
        redrawCanvasTexture(neonTexture(), drawNeon(family));
        invalidate();
      });
    return () => {
      cancelled = true;
    };
  }, [invalidate]);

  useAmbientFrame(({ clock }) => {
    const m = mesh.current?.material as MeshBasicMaterial | undefined;
    if (!m) return;
    m.opacity =
      0.92 + Math.sin(clock.elapsedTime * 2.1) * 0.04 + (Math.random() < 0.004 ? -0.5 : 0);
  });

  return (
    <mesh ref={mesh} geometry={planeGeometry(2.4, 0.6)} material={material} position={DECOR.neon} />
  );
}

/** Floor, diorama base, two walls with caps and skirting, the window with its sky, the neon. */
export function Shell() {
  const floor = mat('#ffffff', { map: floorTexture(), roughness: 0.9 });
  const base = mat(COLORS.base);
  const wall = mat(COLORS.wall, { roughness: 0.95 });
  const cap = mat(COLORS.wallCap);
  const trim = mat(COLORS.trim);
  const frame = mat(COLORS.windowFrame);

  return (
    <group>
      <Box size={[10, 0.3, 10]} at={[0, -0.3, 0]} material={floor} />
      <Box size={[10.3, 0.55, 10.3]} at={[-0.15, -0.85, -0.15]} material={base} />

      <Box size={[10.3, 6, 0.3]} at={[-0.15, 0, -5.15]} material={wall} castShadow={false} />
      <Box size={[0.3, 6, 10]} at={[-5.15, 0, 0]} material={wall} castShadow={false} />
      <Box size={[10.3, 0.05, 0.3]} at={[-0.15, 6, -5.15]} material={cap} />
      <Box size={[0.3, 0.05, 10]} at={[-5.15, 6, 0]} material={cap} />
      <Box size={[10, 0.16, 0.04]} at={[0, 0, -4.98]} material={trim} />
      <Box size={[0.04, 0.16, 10]} at={[-4.98, 0, 0]} material={trim} />

      {/* Window on the left wall: the sky follows the time in Hyderabad. */}
      <Sky />
      <Box size={[0.12, 0.1, 2.6]} at={[-4.95, 2.35, -1]} material={frame} />
      <Box size={[0.12, 0.1, 2.6]} at={[-4.95, 4.45, -1]} material={frame} />
      <Box size={[0.12, 2.2, 0.1]} at={[-4.95, 2.35, -2.25]} material={frame} />
      <Box size={[0.12, 2.2, 0.1]} at={[-4.95, 2.35, 0.25]} material={frame} />
      <Box size={[0.06, 2.1, 0.05]} at={[-4.96, 2.4, -1]} material={frame} />
      <Box size={[0.06, 0.05, 2.5]} at={[-4.96, 3.42, -1]} material={frame} />
      <Box size={[0.3, 0.06, 2.7]} at={[-4.85, 2.29, -1]} material={frame} />

      <Neon />
    </group>
  );
}
