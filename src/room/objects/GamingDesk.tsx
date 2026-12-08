'use client';

import { useEffect, useRef } from 'react';
import { useThree, type ThreeEvent } from '@react-three/fiber';
import { DoubleSide, MeshBasicMaterial, type Material } from 'three';
import {
  coneGeometry,
  cylinderGeometry,
  planeGeometry,
  sphereGeometry,
  torusGeometry,
} from '../geometries';
import { COLORS, darkMetal, keepEmissive, mat, metal } from '../materials';
import { Box, Cylinder, RoundedBox, SoftShadow } from '../primitives';
import { timeAgo, truncate } from '@/lib/live/format';
import type { Commit } from '@/lib/live/types';
import { useRoomLive } from '../live';
import { useRoomStore } from '../store';
import { useTerminalStore } from '../terminal/store';
import { canvasTexture, fontFamilyFromVar, lazy, redrawCanvasTexture } from '../textures';

/*
 * The desk (opens Projects): a paper top on ink legs, two monitors (the left one shows the latest
 * commit and opens the terminal), a keyboard with one soft backlight, mouse, headset, an
 * architect's lamp and the chair. Clickable: Room.tsx wraps it in <Interactive id="desk">, so
 * everything here is in LOCAL coordinates around the desk origin (registry `desk`, world
 * (1, 0, -4)); the back wall is at local z = -1. The lamp light (Lights.tsx) sits at local
 * (-0.95, 2.28, -0.25), inside the lamp's shade, and the screen light at local (0.55, 2.4, 0.5),
 * in front of the monitors.
 */

/** The "latest commit" screen when there is no live commit (no GitHub, or it is down). */
const COMMIT = {
  repo: 'portfolio27',
  when: 'soon',
  branch: 'main',
  message: 'latest commit here',
  hash: '-------',
} as const;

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
    x.fillStyle = COLORS.ink;
    x.fillRect(0, 0, w, h);
    // title bar: three quiet dots, the command
    x.fillStyle = COLORS.inkRaised;
    x.fillRect(0, 0, w, 34);
    x.fillStyle = COLORS.inkLine;
    for (let i = 0; i < 3; i++) {
      x.beginPath();
      x.arc(22 + i * 22, 17, 6.5, 0, 7);
      x.fill();
    }
    x.textBaseline = 'alphabetic';
    x.font = `20px ${family}`;
    x.fillStyle = COLORS.muted;
    x.fillText(`~/${repo} — git log -1`, 96, 24);
    // body: big type so it reads at room scale
    x.font = `24px ${family}`;
    x.fillStyle = COLORS.lineStrong;
    x.fillText('latest commit', 28, 84);
    const room = w - 56;
    if (commit) {
      const ago = timeAgo(commit.at);
      const head = ago ? `${repo} · ${ago}` : repo;
      fitText(x, head, 600, 54, family, room);
      x.fillStyle = COLORS.paper;
      x.fillText(repo, 28, 160);
      const repoWidth = x.measureText(repo).width;
      if (ago) {
        x.fillStyle = COLORS.fieldHi;
        x.fillText(` · ${ago}`, 28 + repoWidth, 160);
      }
      const message = truncate(commit.message, 28);
      fitText(x, message, 400, 36, family, room);
      x.fillStyle = COLORS.paperSunk;
      x.fillText(message, 28, 230);
    } else {
      x.font = `600 66px ${family}`;
      x.fillStyle = COLORS.paper;
      x.fillText(COMMIT.repo, 26, 152);
      x.font = `500 40px ${family}`;
      x.fillStyle = COLORS.fieldHi;
      x.fillText(COMMIT.when, 28, 210);
      const whenWidth = x.measureText(COMMIT.when).width;
      x.fillStyle = COLORS.muted;
      x.fillText(` · ${COMMIT.branch}`, 28 + whenWidth, 210);
      x.font = `36px ${family}`;
      x.fillStyle = COLORS.paperSunk;
      x.fillText(COMMIT.message, 28, 262);
      x.font = `22px ${family}`;
      x.fillStyle = COLORS.muted;
      x.fillText(`commit ${COMMIT.hash}`, 28, 300);
    }
    x.font = `22px ${family}`;
    x.fillStyle = COLORS.fieldHi;
    x.fillText('$', 28, 338);
    x.fillRect(50, 320, 13, 22);
  };

/** The right screen: a calm, blue racing game (a road to the horizon, a car from behind). */
const drawGame = (family: string) => (x: CanvasRenderingContext2D, w: number, h: number) => {
  const horizon = h * 0.56;
  // sky: the blue field with its soft highlight
  const sky = x.createLinearGradient(0, 0, 0, horizon);
  sky.addColorStop(0, COLORS.field);
  sky.addColorStop(1, COLORS.fieldHi);
  x.fillStyle = sky;
  x.fillRect(0, 0, w, horizon);
  // sun
  x.fillStyle = COLORS.fieldTint;
  x.beginPath();
  x.arc(w * 0.68, horizon - 70, 34, 0, Math.PI * 2);
  x.fill();
  // hills
  x.fillStyle = COLORS.fieldDeep;
  x.beginPath();
  x.moveTo(0, horizon);
  const peaks = [0.1, 0.3, 0.18, 0.36, 0.22, 0.12, 0.32, 0.2, 0.28, 0.12];
  peaks.forEach((p, i) => x.lineTo(((i + 0.5) / peaks.length) * w, horizon - p * 110));
  x.lineTo(w, horizon);
  x.fill();
  // ground
  x.fillStyle = COLORS.inkRaised;
  x.fillRect(0, horizon, w, h - horizon);
  // road
  x.fillStyle = COLORS.inkSoft;
  x.beginPath();
  x.moveTo(w / 2 - 10, horizon);
  x.lineTo(w / 2 + 10, horizon);
  x.lineTo(w / 2 + 200, h);
  x.lineTo(w / 2 - 200, h);
  x.fill();
  x.fillStyle = COLORS.paper;
  for (let i = 0; i < 5; i++) {
    const t0 = Math.pow(i / 5, 1.6);
    const t1 = Math.pow((i + 0.5) / 5, 1.6);
    const y0 = horizon + (h - horizon) * t0;
    const y1 = horizon + (h - horizon) * t1;
    x.fillRect(w / 2 - 1 - t1 * 3, y0, 2 + t1 * 6, y1 - y0);
  }
  // the player's car, from behind
  x.fillStyle = COLORS.paper;
  x.fillRect(w / 2 - 54, h - 74, 108, 34);
  x.fillRect(w / 2 - 38, h - 98, 76, 26);
  x.fillStyle = COLORS.ink;
  x.fillRect(w / 2 - 30, h - 93, 60, 16);
  x.fillRect(w / 2 - 58, h - 42, 26, 18);
  x.fillRect(w / 2 + 32, h - 42, 26, 18);
  // HUD
  x.font = `600 30px ${family}`;
  x.fillStyle = COLORS.paper;
  x.fillText('LAP 2/3', 22, 44);
  x.textAlign = 'right';
  x.fillText('1st', w - 22, 44);
  x.font = `600 40px ${family}`;
  x.fillText('184', w - 70, h - 26);
  x.font = `20px ${family}`;
  x.fillText('km/h', w - 18, h - 26);
  x.textAlign = 'left';
};

const commitTexture = lazy(() => canvasTexture(512, 360, drawCommit(monoFamily(), null)));
const gameTexture = lazy(() => canvasTexture(512, 360, drawGame(monoFamily())));

/** Keycaps over one soft backlight (no rainbow): a pale blue glow between ink caps. */
const keyboardTexture = lazy(() =>
  canvasTexture(256, 84, (x, w, h) => {
    x.fillStyle = COLORS.screenGlow;
    x.fillRect(0, 0, w, h);
    x.fillStyle = COLORS.inkRaised;
    const rows = 5;
    const cols = 15;
    const kw = w / cols;
    const kh = h / rows;
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) {
        if (r === 4 && c > 3 && c < 11) continue;
        x.fillRect(c * kw + 2.5, r * kh + 2.5, kw - 5, kh - 5);
      }
    x.fillRect(4 * kw + 2.5, 4 * kh + 2.5, 7 * kw - 5, kh - 5); // space bar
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
  const ink = mat(COLORS.ink, { roughness: 0.5 });
  const stand = darkMetal();
  return (
    <group position={[x, 1.55, -0.42]} rotation={[0, rotationY, 0]}>
      <RoundedBox size={[0.4, 0.025, 0.24]} at={[0, 0, 0.02]} radius={0.01} material={stand} />
      <RoundedBox size={[0.07, 0.42, 0.04]} at={[0, 0.02, -0.07]} radius={0.015} material={stand} />
      <RoundedBox size={[1.08, 0.66, 0.045]} at={[0, 0.3, -0.02]} radius={0.015} material={ink} />
      <RoundedBox size={[0.5, 0.34, 0.05]} at={[0, 0.46, -0.06]} radius={0.02} material={ink} />
      <mesh
        geometry={planeGeometry(1.03, 0.6)}
        material={screen}
        position={[0, 0.635, 0.003]}
        onClick={onScreenClick}
        onPointerOver={onScreenClick ? screenPointerOver : undefined}
        onPointerOut={onScreenClick ? screenPointerOut : undefined}
      />
    </group>
  );
}

/** The chair, backrest towards the room: ink shell, a blue cushion, five-star base. */
function Chair() {
  const ink = mat(COLORS.ink, { roughness: 0.75 });
  const cushion = mat(COLORS.fieldMuted, { roughness: 0.85 });
  const base = darkMetal();
  const caster = mat(COLORS.inkSoft, { roughness: 0.6 });
  return (
    <group position={[0.35, 0, 1.3]} rotation={[0, 0.28, 0]}>
      <SoftShadow at={[0, 0, 0]} size={[1.1, 1.1]} opacity={0.2} />
      {/* five-star base with casters */}
      {[0, 1, 2, 3, 4].map((i) => (
        <group key={i} rotation={[0, (i * Math.PI * 2) / 5, 0]}>
          <RoundedBox
            size={[0.07, 0.05, 0.42]}
            at={[0, 0.07, 0.21]}
            radius={0.018}
            material={base}
          />
          <mesh
            geometry={sphereGeometry(0.04, 10, 8)}
            material={caster}
            position={[0, 0.04, 0.4]}
          />
        </group>
      ))}
      <Cylinder
        top={0.035}
        bottom={0.035}
        height={0.72}
        segments={14}
        at={[0, 0.1, 0]}
        material={base}
      />
      <Cylinder
        top={0.06}
        bottom={0.07}
        height={0.22}
        segments={14}
        at={[0, 0.1, 0]}
        material={ink}
      />
      {/* seat */}
      <RoundedBox size={[0.82, 0.08, 0.78]} at={[0, 0.8, 0]} radius={0.03} material={ink} />
      <RoundedBox size={[0.74, 0.08, 0.7]} at={[0, 0.86, -0.02]} radius={0.04} material={cushion} />
      {/* armrests */}
      {[-0.46, 0.46].map((ax) => (
        <group key={ax}>
          <Box size={[0.05, 0.3, 0.05]} at={[ax, 0.86, 0.02]} material={base} castShadow={false} />
          <RoundedBox size={[0.09, 0.045, 0.36]} at={[ax, 1.16, 0]} radius={0.02} material={ink} />
        </group>
      ))}
      {/* backrest, reclined a little, with its cushion facing the desk */}
      <group position={[0, 0.94, 0.36]} rotation={[0.1, 0, 0]}>
        <RoundedBox size={[0.74, 1.3, 0.1]} at={[0, 0, 0]} radius={0.04} material={ink} />
        <RoundedBox
          size={[0.6, 1.08, 0.06]}
          at={[0, 0.12, -0.06]}
          radius={0.03}
          material={cushion}
        />
        <RoundedBox size={[0.4, 0.16, 0.08]} at={[0, 1.32, -0.01]} radius={0.04} material={ink} />
      </group>
    </group>
  );
}

/**
 * Two monitors (latest commit + a game), keyboard with one soft backlight, mouse on a desk mat,
 * headset on a stand, an architect's lamp and the chair.
 */
export function GamingDesk() {
  const invalidate = useThree((state) => state.invalidate);

  const top = mat(COLORS.paper, { roughness: 0.7 });
  const legs = mat(COLORS.ink, { roughness: 0.55 });
  const ink = mat(COLORS.ink, { roughness: 0.6 });
  const keys = mat(COLORS.inkRaised, { roughness: 0.6 });
  const deskMat = mat(COLORS.inkSoft, { roughness: 0.95 });
  const arm = mat(COLORS.ink, { roughness: 0.45 });
  const shade = keepEmissive(
    mat(COLORS.ink, { emissive: COLORS.lampGlow, emissiveIntensity: 0.0, side: DoubleSide }),
  );
  const shadeInside = keepEmissive(
    mat(COLORS.paper, { emissive: COLORS.lampGlow, emissiveIntensity: 0.6, side: DoubleSide }),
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

  return (
    <group>
      <SoftShadow at={[0, 0, 0]} size={[3.8, 1.9]} opacity={0.14} />
      {/* desk: a paper top on two ink frames */}
      <RoundedBox size={[3.4, 0.08, 1.5]} at={[0, 1.47, 0]} radius={0.02} material={top} />
      {[-1.45, 1.45].map((lx) => (
        <group key={lx}>
          <RoundedBox size={[0.08, 1.38, 0.08]} at={[lx, 0.07, 0]} radius={0.015} material={legs} />
          <RoundedBox size={[0.1, 0.07, 1.3]} at={[lx, 0, 0]} radius={0.02} material={legs} />
          <Box size={[0.08, 0.05, 1.3]} at={[lx, 1.42, 0]} material={legs} castShadow={false} />
        </group>
      ))}
      <Box size={[2.8, 0.06, 0.05]} at={[0, 1.36, -0.45]} material={legs} castShadow={false} />

      {/* monitors, angled in a little */}
      <Monitor x={0} rotationY={0.14} screen={commitMaterial()} onScreenClick={openTerminal} />
      <Monitor x={1.1} rotationY={-0.14} screen={gameMaterial()} />

      {/* desk mat, keyboard, mouse */}
      <RoundedBox
        size={[1.9, 0.01, 0.58]}
        at={[0.6, 1.55, 0.28]}
        radius={0.004}
        material={deskMat}
        castShadow={false}
      />
      <RoundedBox
        size={[0.95, 0.035, 0.3]}
        at={[0.4, 1.56, 0.27]}
        rotation={[0, -0.04, 0]}
        radius={0.01}
        material={keys}
        castShadow={false}
      />
      <mesh
        geometry={planeGeometry(0.92, 0.28)}
        material={keyboardMaterial()}
        position={[0.4, 1.5965, 0.27]}
        rotation={[-Math.PI / 2, 0, -0.04]}
      />
      <mesh
        geometry={sphereGeometry(0.06, 14, 10)}
        material={ink}
        position={[1.2, 1.565, 0.3]}
        scale={[0.8, 0.45, 1.3]}
      />

      {/* headset on a stand, front left */}
      <group position={[-1.2, 1.55, 0.3]} rotation={[0, 0.5, 0]}>
        <Cylinder top={0.08} bottom={0.09} height={0.025} segments={20} material={ink} />
        <Cylinder
          top={0.014}
          bottom={0.014}
          height={0.42}
          segments={10}
          at={[0, 0.025, 0]}
          material={metal()}
        />
        <mesh
          geometry={torusGeometry(0.15, 0.022, 8, 24, Math.PI)}
          material={ink}
          position={[0, 0.3, 0]}
          castShadow
        />
        {[-0.15, 0.15].map((cx) => (
          <group key={cx} position={[cx, 0.27, 0]} rotation={[0, 0, Math.PI / 2]}>
            <Cylinder
              top={0.072}
              bottom={0.072}
              height={0.065}
              segments={20}
              at={[0, -0.0325, 0]}
              material={ink}
            />
            <Cylinder
              top={0.05}
              bottom={0.05}
              height={0.01}
              segments={20}
              at={[0, cx > 0 ? -0.042 : 0.032, 0]}
              material={mat(COLORS.inkSoft, { roughness: 0.9 })}
              castShadow={false}
            />
          </group>
        ))}
      </group>

      {/* architect's lamp: base, two arms, a cone shade around the lamp light */}
      <Cylinder
        top={0.12}
        bottom={0.14}
        height={0.035}
        segments={24}
        at={[-1.42, 1.55, -0.3]}
        material={arm}
      />
      <mesh
        geometry={cylinderGeometry(0.018, 0.018, 0.62, 10)}
        material={arm}
        position={[-1.35, 1.86, -0.3]}
        rotation={[0, 0, -0.25]}
        castShadow
      />
      <mesh
        geometry={cylinderGeometry(0.018, 0.018, 0.5, 10)}
        material={arm}
        position={[-1.1, 2.25, -0.28]}
        rotation={[0, 0, -1.1]}
        castShadow
      />
      <mesh
        geometry={sphereGeometry(0.03, 10, 8)}
        material={metal()}
        position={[-1.27, 2.15, -0.29]}
      />
      <group position={[-0.93, 2.36, -0.25]} rotation={[0, 0, 0.5]}>
        <mesh geometry={coneGeometry(0.16, 0.24, 24, true)} material={shade} castShadow />
        <mesh
          geometry={coneGeometry(0.15, 0.225, 24, true)}
          material={shadeInside}
          position={[0, -0.012, 0]}
        />
        <mesh
          geometry={sphereGeometry(0.05, 12, 10)}
          material={bulbMaterial()}
          position={[0, -0.08, 0]}
        />
      </group>

      <Chair />
    </group>
  );
}
