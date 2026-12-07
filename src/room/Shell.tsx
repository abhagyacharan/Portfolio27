'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import { AdditiveBlending, MeshBasicMaterial, type Mesh } from 'three';
import { useAmbientFrame } from './ambient';
import { planeGeometry } from './geometries';
import { COLORS, mat } from './materials';
import { Box } from './primitives';
import { DECOR } from './registry';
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

const skyTexture = lazy(() =>
  canvasTexture(256, 220, (x, w, h) => {
    const g = x.createLinearGradient(w, 0, 0, h);
    g.addColorStop(0, '#2ef0c4');
    g.addColorStop(0.45, '#0f7fae');
    g.addColorStop(1, '#0a1a44');
    x.fillStyle = g;
    x.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) {
      x.fillStyle = `rgba(255,255,255,${rand(0.2, 0.8)})`;
      x.fillRect(rand(0, w), rand(h * 0.35, h), 1.5, 1.5);
    }
    x.fillStyle = 'rgba(255,255,255,.92)';
    x.beginPath();
    x.arc(w * 0.28, h * 0.3, 16, 0, 7);
    x.fill();
    x.fillStyle = '#071230'; // skyline
    let px = 0;
    while (px < w) {
      const bw = rand(14, 30);
      const bh = rand(20, 70);
      x.fillRect(px, h - bh, bw - 2, bh);
      px += bw;
    }
  }),
);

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

      {/* Window on the left wall: static night sky (phase 3 makes it follow the time of day). */}
      <mesh
        geometry={planeGeometry(2.4, 2.0)}
        material={skyMaterial()}
        rotation={[0, Math.PI / 2, 0]}
        position={[-4.985, 3.45, -1]}
      />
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
