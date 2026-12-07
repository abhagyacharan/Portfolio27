'use client';

import { useEffect, useRef } from 'react';
import { useThree, type ThreeEvent } from '@react-three/fiber';
import {
  AdditiveBlending,
  DoubleSide,
  MeshBasicMaterial,
  TorusGeometry,
  type Material,
  type Mesh,
} from 'three';
import { useAmbientFrame } from '../ambient';
import { coneGeometry, planeGeometry, sharedGeometry, sphereGeometry } from '../geometries';
import { COLORS, keepEmissive, mat } from '../materials';
import { Box, Cylinder } from '../primitives';
import { timeAgo, truncate } from '@/lib/live/format';
import type { Commit } from '@/lib/live/types';
import { useRoomLive } from '../live';
import { useRoomStore } from '../store';
import { useTerminalStore } from '../terminal/store';
import { canvasTexture, fontFamilyFromVar, lazy, redrawCanvasTexture } from '../textures';

/*
 * The gaming desk (opens Projects). Clickable: Room.tsx wraps it in <Interactive id="desk">, so
 * everything here is in LOCAL coordinates around the desk origin (registry `desk`, world
 * (1, 0, -4)); the back wall is at local z = -1. The shell's lamp light sits at local
 * (-0.75, 2.3, -0.3), inside the lamp shade, and its screen light at local (0.2, 2.5, 0.5), in
 * front of the monitors.
 */

/** The "latest commit" screen when there is no live commit (no GitHub, or it is down). */
const COMMIT = {
  repo: 'portfolio27',
  when: 'soon',
  branch: 'main',
  message: 'latest commit here',
  hash: '-------',
} as const;

/** Raycast that never hits (decoration inside a clickable group). */
const noRaycast = () => {};

const monoFamily = () => fontFamilyFromVar('--font-jetbrains-mono', 'ui-monospace, monospace');

/* --- screen textures, drawn once in the browser --- */

/** Sets `font` (weight + family) at the largest size up to `max` px that fits `width`. */
function fitText(
  x: CanvasRenderingContext2D,
  text: string,
  weight: number,
  max: number,
  family: string,
  width: number,
) {
  let size = max;
  x.font = `${weight} ${size}px ${family}`;
  const measured = x.measureText(text).width;
  if (measured > width) {
    size = Math.max(14, Math.floor((max * width) / measured));
    x.font = `${weight} ${size}px ${family}`;
  }
}

const drawCommit =
  (family: string, commit: Commit | null) =>
  (x: CanvasRenderingContext2D, w: number, h: number) => {
    const repo = commit ? (commit.repo.split('/').pop() ?? commit.repo) : COMMIT.repo;
    x.fillStyle = COLORS.base;
    x.fillRect(0, 0, w, h);
    // title bar
    x.fillStyle = COLORS.trim;
    x.fillRect(0, 0, w, 34);
    [COLORS.red, COLORS.yellow, COLORS.teal].forEach((c, i) => {
      x.fillStyle = c;
      x.beginPath();
      x.arc(22 + i * 22, 17, 6.5, 0, 7);
      x.fill();
    });
    x.textBaseline = 'alphabetic';
    x.font = `20px ${family}`;
    x.fillStyle = 'rgba(232,225,214,.45)';
    x.fillText(`~/${repo} — git log -1`, 96, 24);
    // body: big type so it reads at room scale
    x.font = `24px ${family}`;
    x.fillStyle = COLORS.tealSoft;
    x.fillText('latest commit', 28, 84);
    const room = w - 56;
    if (commit) {
      const ago = timeAgo(commit.at);
      const head = ago ? `${repo} · ${ago}` : repo;
      fitText(x, head, 600, 54, family, room);
      x.fillStyle = COLORS.teal;
      x.fillText(repo, 28, 160);
      const repoWidth = x.measureText(repo).width;
      if (ago) {
        x.fillStyle = COLORS.yellow;
        x.fillText(` · ${ago}`, 28 + repoWidth, 160);
      }
      const message = truncate(commit.message, 28);
      fitText(x, message, 400, 36, family, room);
      x.fillStyle = COLORS.cream;
      x.fillText(message, 28, 230);
    } else {
      x.font = `600 66px ${family}`;
      x.fillStyle = COLORS.teal;
      x.fillText(COMMIT.repo, 26, 152);
      x.font = `500 40px ${family}`;
      x.fillStyle = COLORS.yellow;
      x.fillText(COMMIT.when, 28, 210);
      const whenWidth = x.measureText(COMMIT.when).width;
      x.fillStyle = 'rgba(232,225,214,.5)';
      x.fillText(` · ${COMMIT.branch}`, 28 + whenWidth, 210);
      x.font = `36px ${family}`;
      x.fillStyle = COLORS.cream;
      x.fillText(COMMIT.message, 28, 262);
      x.font = `22px ${family}`;
      x.fillStyle = 'rgba(232,225,214,.4)';
      x.fillText(`commit ${COMMIT.hash}`, 28, 300);
    }
    x.font = `22px ${family}`;
    x.fillStyle = COLORS.teal;
    x.fillText('$', 28, 338);
    x.fillRect(50, 320, 13, 22);
  };

const drawGame = (family: string) => (x: CanvasRenderingContext2D, w: number, h: number) => {
  const horizon = h * 0.56;
  // sky
  const sky = x.createLinearGradient(0, 0, 0, horizon);
  sky.addColorStop(0, COLORS.base);
  sky.addColorStop(0.45, COLORS.violet);
  sky.addColorStop(0.85, COLORS.pink);
  sky.addColorStop(1, COLORS.orange);
  x.fillStyle = sky;
  x.fillRect(0, 0, w, horizon);
  // striped sun
  const sun = x.createLinearGradient(0, horizon - 150, 0, horizon);
  sun.addColorStop(0, COLORS.yellow);
  sun.addColorStop(1, COLORS.orange);
  x.fillStyle = sun;
  x.beginPath();
  x.arc(w / 2, horizon - 10, 92, Math.PI, 0);
  x.fill();
  x.fillStyle = COLORS.pink;
  for (let i = 0; i < 5; i++) x.fillRect(w / 2 - 100, horizon - 62 + i * 12, 200, 3 + i);
  // mountains
  x.fillStyle = COLORS.base;
  x.beginPath();
  x.moveTo(0, horizon);
  const peaks = [0.06, 0.32, 0.14, 0.4, 0.2, 0.08, 0.36, 0.18, 0.3, 0.1];
  peaks.forEach((p, i) => x.lineTo(((i + 0.5) / peaks.length) * w, horizon - p * 120));
  x.lineTo(w, horizon);
  x.fill();
  // ground grid
  x.fillStyle = COLORS.base;
  x.fillRect(0, horizon, w, h - horizon);
  x.strokeStyle = COLORS.teal;
  x.globalAlpha = 0.7;
  x.lineWidth = 2;
  for (let i = -10; i <= 10; i++) {
    x.beginPath();
    x.moveTo(w / 2 + i * 14, horizon);
    x.lineTo(w / 2 + i * 120, h);
    x.stroke();
  }
  for (let i = 1; i < 9; i++) {
    const y = horizon + (h - horizon) * Math.pow(i / 8, 1.8);
    x.beginPath();
    x.moveTo(0, y);
    x.lineTo(w, y);
    x.stroke();
  }
  x.globalAlpha = 1;
  // road
  x.fillStyle = COLORS.trim;
  x.beginPath();
  x.moveTo(w / 2 - 12, horizon);
  x.lineTo(w / 2 + 12, horizon);
  x.lineTo(w / 2 + 190, h);
  x.lineTo(w / 2 - 190, h);
  x.fill();
  x.fillStyle = COLORS.cream;
  for (let i = 0; i < 5; i++) {
    const t0 = Math.pow(i / 5, 1.6);
    const t1 = Math.pow((i + 0.5) / 5, 1.6);
    const y0 = horizon + (h - horizon) * t0;
    const y1 = horizon + (h - horizon) * t1;
    x.fillRect(w / 2 - 1 - t1 * 3, y0, 2 + t1 * 6, y1 - y0);
  }
  // the player's car, from behind
  x.fillStyle = COLORS.red;
  x.fillRect(w / 2 - 54, h - 74, 108, 34);
  x.fillRect(w / 2 - 38, h - 98, 76, 26);
  x.fillStyle = COLORS.base;
  x.fillRect(w / 2 - 30, h - 93, 60, 16);
  x.fillRect(w / 2 - 58, h - 42, 26, 18);
  x.fillRect(w / 2 + 32, h - 42, 26, 18);
  x.fillStyle = COLORS.yellow;
  x.fillRect(w / 2 - 50, h - 64, 18, 8);
  x.fillRect(w / 2 + 32, h - 64, 18, 8);
  // HUD
  x.font = `600 30px ${family}`;
  x.fillStyle = COLORS.paper;
  x.fillText('LAP 2/3', 22, 44);
  x.textAlign = 'right';
  x.fillText('1st', w - 22, 44);
  x.font = `600 40px ${family}`;
  x.fillStyle = COLORS.teal;
  x.fillText('184', w - 70, h - 26);
  x.font = `20px ${family}`;
  x.fillStyle = COLORS.paper;
  x.fillText('km/h', w - 18, h - 26);
  x.textAlign = 'left';
};

const commitTexture = lazy(() => canvasTexture(512, 360, drawCommit(monoFamily(), null)));
const gameTexture = lazy(() => canvasTexture(512, 360, drawGame(monoFamily())));

/** RGB keycaps: a rainbow backlight showing between dark caps. */
const keyboardTexture = lazy(() =>
  canvasTexture(256, 84, (x, w, h) => {
    const glow = x.createLinearGradient(0, 0, w, 0);
    [COLORS.red, COLORS.orange, COLORS.yellow, COLORS.lime, COLORS.teal, COLORS.blue, COLORS.violet]
      .map((c, i, all) => [c, i / (all.length - 1)] as const)
      .forEach(([c, t]) => glow.addColorStop(t, c));
    x.fillStyle = glow;
    x.fillRect(0, 0, w, h);
    x.fillStyle = 'rgba(13,17,24,.55)';
    x.fillRect(0, 0, w, h);
    x.fillStyle = COLORS.plastic;
    const rows = 5;
    const cols = 15;
    const kw = w / cols;
    const kh = h / rows;
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) {
        if (r === 4 && c > 3 && c < 11) continue;
        x.fillRect(c * kw + 2, r * kh + 2, kw - 4, kh - 4);
      }
    x.fillRect(4 * kw + 2, 4 * kh + 2, 7 * kw - 4, kh - 4); // space bar
  }),
);

/** Soft round glow for the RGB light on the floor. */
const glowTexture = lazy(() =>
  canvasTexture(128, 64, (x, w, h) => {
    // A circle squashed into the canvas: an ellipse that fades out to the edges.
    const g = x.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    g.addColorStop(0, 'rgba(255,255,255,.55)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    x.setTransform(1, 0, 0, h / w, 0, 0);
    x.fillStyle = g;
    x.fillRect(0, 0, w, w);
  }),
);

/* --- self-lit materials (MeshBasicMaterial, so the hover tint leaves them alone) --- */

const commitMaterial = lazy(
  () => new MeshBasicMaterial({ map: commitTexture(), toneMapped: false }),
);
const gameMaterial = lazy(() => new MeshBasicMaterial({ map: gameTexture(), toneMapped: false }));
const keyboardMaterial = lazy(() => new MeshBasicMaterial({ map: keyboardTexture() }));
const bulbMaterial = lazy(
  () => new MeshBasicMaterial({ color: COLORS.lampGlow, toneMapped: false }),
);
const stripMaterial = lazy(() => new MeshBasicMaterial({ color: COLORS.teal, toneMapped: false }));
const floorGlowMaterial = lazy(
  () =>
    new MeshBasicMaterial({
      color: COLORS.teal,
      map: glowTexture(),
      transparent: true,
      blending: AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    }),
);

const headbandGeometry = () =>
  sharedGeometry('torus:headband', () => new TorusGeometry(0.15, 0.025, 6, 18, Math.PI));

/**
 * A click on the left screen opens the terminal instead of the Projects panel (phase 3 spec
 * §2.2). Focus goes back to the corner's terminal button when it closes; the desk's hotspot
 * button still opens Projects, and the corner button keeps the terminal reachable by keyboard.
 */
function openTerminal(event: ThreeEvent<MouseEvent>) {
  const launcher = document.querySelector<HTMLElement>('[data-terminal-launcher]');
  // A room without a terminal: let the click reach the desk, which opens Projects.
  if (!launcher) return;
  event.stopPropagation();
  // The dialog's overlay covers the canvas, so no pointerout would clear the hover.
  useRoomStore.getState().hover(null);
  useTerminalStore.getState().show(launcher);
}

/**
 * Hovering the left screen is not hovering the desk: it would lift the desk and label it
 * "Projects" while a click opens the terminal. Only when a terminal is on the page.
 */
function screenPointerOver(event: ThreeEvent<PointerEvent>) {
  if (!document.querySelector('[data-terminal-launcher]')) return;
  event.stopPropagation();
  if (event.pointerType === 'touch') return;
  useRoomStore.getState().hover(null);
  // Pointer events land on the canvas (the room sets no other event source).
  (event.nativeEvent.target as HTMLElement).style.cursor = 'pointer';
}

function screenPointerOut(event: ThreeEvent<PointerEvent>) {
  if (!document.querySelector('[data-terminal-launcher]')) return;
  event.stopPropagation();
  (event.nativeEvent.target as HTMLElement).style.cursor = '';
}

/** One monitor on a stand; `screen` is the screen plane's material. */
function Monitor({
  x,
  rotationY,
  screen,
  onScreenClick,
}: {
  x: number;
  rotationY: number;
  screen: Material;
  onScreenClick?: (event: ThreeEvent<MouseEvent>) => void;
}) {
  const black = mat(COLORS.black, { roughness: 0.5 });
  const metal = mat(COLORS.metal, { roughness: 0.45, metalness: 0.5 });
  return (
    <group position={[x, 1.5, -0.42]} rotation={[0, rotationY, 0]}>
      <Box size={[0.42, 0.025, 0.26]} at={[0, 0, 0.02]} material={metal} castShadow={false} />
      <Box size={[0.08, 0.42, 0.05]} at={[0, 0.02, -0.07]} material={metal} />
      <Box size={[1.1, 0.68, 0.05]} at={[0, 0.3, -0.02]} material={black} />
      <Box size={[0.6, 0.4, 0.06]} at={[0, 0.44, -0.07]} material={black} castShadow={false} />
      <mesh
        geometry={planeGeometry(1.04, 0.62)}
        material={screen}
        position={[0, 0.64, 0.008]}
        onClick={onScreenClick}
        onPointerOver={onScreenClick ? screenPointerOver : undefined}
        onPointerOut={onScreenClick ? screenPointerOut : undefined}
      />
    </group>
  );
}

/** Gaming chair (backrest towards the room) with a jacket over the backrest. */
function Chair() {
  const black = mat(COLORS.speaker, { roughness: 0.7 });
  const accent = mat(COLORS.chair, { roughness: 0.7 });
  const metal = mat(COLORS.metal, { roughness: 0.45, metalness: 0.5 });
  const jacket = mat(COLORS.periwinkle, { roughness: 0.95 });
  const seam = mat(COLORS.beanbag, { roughness: 0.95 });
  const collar = mat(COLORS.cream, { roughness: 1 });
  return (
    <group position={[0.35, 0, 1.3]} rotation={[0, 0.28, 0]}>
      {/* five-star base with casters */}
      {[0, 1, 2, 3, 4].map((i) => (
        <group key={i} rotation={[0, (i * Math.PI * 2) / 5, 0]}>
          <Box size={[0.07, 0.05, 0.42]} at={[0, 0.07, 0.21]} material={metal} />
          <Cylinder
            top={0.035}
            bottom={0.035}
            height={0.07}
            segments={8}
            at={[0, 0, 0.4]}
            material={black}
            castShadow={false}
          />
        </group>
      ))}
      <Cylinder
        top={0.04}
        bottom={0.04}
        height={0.78}
        segments={10}
        at={[0, 0.1, 0]}
        material={metal}
      />
      <Cylinder
        top={0.065}
        bottom={0.075}
        height={0.26}
        segments={10}
        at={[0, 0.1, 0]}
        material={black}
      />
      {/* seat with side bolsters */}
      <Box size={[0.84, 0.13, 0.8]} at={[0, 0.86, 0]} material={black} />
      <Box size={[0.12, 0.08, 0.78]} at={[-0.38, 0.97, 0]} material={accent} />
      <Box size={[0.12, 0.08, 0.78]} at={[0.38, 0.97, 0]} material={accent} />
      {/* armrests */}
      {[-0.48, 0.48].map((ax) => (
        <group key={ax}>
          <Box size={[0.06, 0.3, 0.06]} at={[ax, 0.95, 0.02]} material={metal} castShadow={false} />
          <Box size={[0.1, 0.05, 0.38]} at={[ax, 1.25, 0.0]} material={black} />
        </group>
      ))}
      {/* backrest, reclined slightly, with the jacket draped over it */}
      <group position={[0, 0.98, 0.36]} rotation={[0.1, 0, 0]}>
        <Box size={[0.72, 1.45, 0.12]} at={[0, 0, 0]} material={black} />
        <Box size={[0.1, 1.15, 0.17]} at={[-0.38, 0.05, 0]} material={accent} />
        <Box size={[0.1, 1.15, 0.17]} at={[0.38, 0.05, 0]} material={accent} />
        <Box size={[0.36, 0.16, 0.07]} at={[0, 1.12, -0.09]} material={accent} castShadow={false} />
        {/* denim jacket with a sherpa collar: over the top, hanging down the room side */}
        <Box size={[0.64, 0.06, 0.24]} at={[0, 1.43, 0]} material={jacket} />
        <Box size={[0.4, 0.09, 0.28]} at={[0, 1.45, 0.01]} material={collar} castShadow={false} />
        <Box size={[0.62, 0.72, 0.04]} at={[0, 0.74, 0.09]} material={jacket} />
        <Box size={[0.62, 0.06, 0.045]} at={[0, 0.72, 0.09]} material={seam} castShadow={false} />
        <Box size={[0.62, 0.02, 0.045]} at={[0, 1.18, 0.09]} material={seam} castShadow={false} />
        <Box size={[0.56, 0.28, 0.04]} at={[0, 1.17, -0.09]} material={jacket} castShadow={false} />
        <Box
          size={[0.12, 0.92, 0.11]}
          at={[-0.45, 0.52, 0.07]}
          rotation={[0, 0, -0.06]}
          material={jacket}
        />
        <Box
          size={[0.12, 0.72, 0.11]}
          at={[0.44, 0.72, 0.1]}
          rotation={[0.25, 0, 0.14]}
          material={jacket}
        />
        <Box size={[0.13, 0.06, 0.12]} at={[-0.47, 0.5, 0.07]} material={seam} castShadow={false} />
      </group>
    </group>
  );
}

/**
 * Two monitors (latest commit + a game), RGB strip under the front edge that slowly cycles hue
 * (holds still with reduced motion), keyboard, mouse on a desk mat, headset on a stand, lamp and
 * the gaming chair with a jacket.
 */
export function GamingDesk() {
  const strip = useRef<Mesh>(null);
  const floorGlow = useRef<Mesh>(null);
  const invalidate = useThree((state) => state.invalidate);

  const wood = mat(COLORS.wood, { roughness: 0.7 });
  const metal = mat(COLORS.metal, { roughness: 0.45, metalness: 0.5 });
  const black = mat(COLORS.black, { roughness: 0.6 });
  const plastic = mat(COLORS.plastic, { roughness: 0.6 });
  const teal = mat(COLORS.teal, { roughness: 0.6 });
  const shade = keepEmissive(
    mat(COLORS.shade, { emissive: COLORS.lampGlow, emissiveIntensity: 0.5, side: DoubleSide }),
  );

  const commit = useRoomLive((state) => state.live.commit ?? null);
  const commitRef = useRef<Commit | null>(commit);

  // Redraw the screens once JetBrains Mono has loaded (next/font loads it with the page).
  useEffect(() => {
    let cancelled = false;
    const family = monoFamily();
    document.fonts
      .load(`600 48px ${family}`)
      .catch(() => [])
      .then(() => {
        if (cancelled) return;
        redrawCanvasTexture(commitTexture(), drawCommit(family, commitRef.current));
        redrawCanvasTexture(gameTexture(), drawGame(family));
        invalidate();
      });
    return () => {
      cancelled = true;
    };
  }, [invalidate]);

  // Redraw the commit screen only when the live commit changes (never per frame).
  useEffect(() => {
    commitRef.current = commit;
    redrawCanvasTexture(commitTexture(), drawCommit(monoFamily(), commit));
    invalidate();
  }, [commit, invalidate]);

  // RGB strip: one slow trip around the colour wheel every 30 s. No allocations.
  useAmbientFrame(({ clock }) => {
    const hue = (clock.elapsedTime / 30 + 0.47) % 1;
    const a = strip.current?.material as MeshBasicMaterial | undefined;
    const b = floorGlow.current?.material as MeshBasicMaterial | undefined;
    a?.color.setHSL(hue, 0.85, 0.58);
    b?.color.setHSL(hue, 0.85, 0.5);
  });

  return (
    <group>
      {/* desk: wood top on a black T-leg frame */}
      <Box size={[3.4, 0.1, 1.5]} at={[0, 1.45, 0]} material={wood} />
      {[-1.45, 1.45].map((lx) => (
        <group key={lx}>
          <Box size={[0.1, 1.36, 0.1]} at={[lx, 0.07, 0]} material={metal} />
          <Box size={[0.12, 0.07, 1.3]} at={[lx, 0, 0]} material={metal} />
          <Box size={[0.1, 0.06, 1.3]} at={[lx, 1.39, 0]} material={metal} castShadow={false} />
        </group>
      ))}
      <Box size={[2.8, 0.08, 0.06]} at={[0, 1.3, -0.45]} material={metal} castShadow={false} />

      {/* RGB strip under the front edge, and its glow on the floor */}
      <mesh
        ref={strip}
        geometry={planeGeometry(3.3, 0.04)}
        material={stripMaterial()}
        position={[0, 1.425, 0.752]}
      />
      <mesh
        ref={floorGlow}
        geometry={planeGeometry(3.8, 1.9)}
        material={floorGlowMaterial()}
        // Light on the floor, not part of the desk: clicks and hovers pass through it.
        raycast={noRaycast}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.03, 0.55]}
      />

      {/* monitors, angled in a little */}
      <Monitor x={0} rotationY={0.14} screen={commitMaterial()} onScreenClick={openTerminal} />
      <Monitor x={1.1} rotationY={-0.14} screen={gameMaterial()} />

      {/* desk mat with a teal rim, keyboard, mouse */}
      <Box size={[1.94, 0.008, 0.62]} at={[0.6, 1.55, 0.28]} material={teal} castShadow={false} />
      <Box size={[1.9, 0.012, 0.58]} at={[0.6, 1.552, 0.28]} material={black} castShadow={false} />
      <Box
        size={[0.95, 0.035, 0.3]}
        at={[0.4, 1.564, 0.27]}
        rotation={[0, -0.04, 0]}
        material={[plastic, plastic, keyboardMaterial(), plastic, plastic, plastic]}
        castShadow={false}
      />
      <mesh
        geometry={sphereGeometry(0.06, 10, 8)}
        material={plastic}
        position={[1.2, 1.566, 0.3]}
        scale={[0.8, 0.5, 1.3]}
      />

      {/* headset on a stand, front left */}
      <group position={[-1.25, 1.55, 0.28]} rotation={[0, 0.5, 0]}>
        <Cylinder
          top={0.09}
          bottom={0.1}
          height={0.03}
          segments={16}
          at={[0, 0, 0]}
          material={metal}
        />
        <Cylinder
          top={0.018}
          bottom={0.018}
          height={0.42}
          segments={8}
          at={[0, 0.03, 0]}
          material={metal}
        />
        <mesh geometry={headbandGeometry()} material={black} position={[0, 0.3, 0]} castShadow />
        {[-0.15, 0.15].map((cx) => (
          <group key={cx} position={[cx, 0.27, 0]} rotation={[0, 0, Math.PI / 2]}>
            <Cylinder
              top={0.075}
              bottom={0.075}
              height={0.07}
              segments={14}
              at={[0, -0.035, 0]}
              material={black}
            />
            <Cylinder
              top={0.05}
              bottom={0.05}
              height={0.012}
              segments={14}
              at={[0, cx > 0 ? -0.047 : 0.035, 0]}
              material={teal}
              castShadow={false}
            />
          </group>
        ))}
      </group>

      {/* desk lamp: shade and bulb around the shell's lamp light */}
      <Cylinder
        top={0.14}
        bottom={0.16}
        height={0.04}
        segments={18}
        at={[-1.42, 1.55, -0.3]}
        material={metal}
      />
      <Box size={[0.04, 0.95, 0.04]} at={[-1.42, 1.59, -0.3]} material={metal} />
      <Box size={[0.66, 0.04, 0.04]} at={[-1.1, 2.5, -0.3]} material={metal} />
      <mesh
        geometry={coneGeometry(0.16, 0.26, 24, true)}
        material={shade}
        position={[-0.8, 2.37, -0.3]}
      />
      <mesh
        geometry={sphereGeometry(0.055, 10, 8)}
        material={bulbMaterial()}
        position={[-0.8, 2.27, -0.3]}
      />

      <Chair />
    </group>
  );
}
