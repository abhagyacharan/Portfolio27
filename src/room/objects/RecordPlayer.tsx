'use client';

import { useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import { MeshBasicMaterial, type Group } from 'three';
import type { Track } from '@/lib/live/types';
import { useAmbientFrame } from '../ambient';
import { cylinderGeometry, planeGeometry } from '../geometries';
import { useRoomLive } from '../live';
import { COLORS, mat } from '../materials';
import { Box, Cylinder } from '../primitives';
import { canvasTexture, fontFamilyFromVar, lazy, redrawCanvasTexture } from '../textures';

/**
 * The record player: cabinet full of records, turntable with a spinning vinyl, a sleeve leaning
 * on the wall and two speakers. Clickable: Room.tsx wraps it in <Interactive id="records">, so
 * coordinates are local to the cabinet origin (registry `records`).
 */

const SLEEVES = [
  COLORS.orange,
  COLORS.teal,
  '#e9eef3',
  COLORS.violet,
  COLORS.yellow,
  COLORS.blue,
  COLORS.pink,
  COLORS.chair,
  COLORS.lime,
  COLORS.red,
  COLORS.periwinkle,
  COLORS.lampGlow,
  '#5d6878',
  COLORS.teal,
];

/** Fixed small tilts in radians (the prototype randomised them; fixed keeps renders stable). */
const TILTS = [
  0.04, -0.05, 0.02, -0.03, 0.06, -0.02, 0.05, -0.06, 0.03, -0.04, 0.01, 0.05, -0.05, 0.02,
];

const SPEAKER_Z = [-1.75, 1.75] as const;
const CONES = [
  [0.85, 0.17],
  [0.38, 0.1],
] as const;
const HALF_PI = Math.PI / 2;

/* --- the "now playing" card: title and artist on a canvas, redrawn only when the track changes --- */

const monoFamily = () => fontFamilyFromVar('--font-jetbrains-mono', 'ui-monospace, monospace');

/** Cuts text with an ellipsis until it fits `maxWidth` at the context's current font. */
function fit(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let end = text.length;
  while (end > 1 && ctx.measureText(`${text.slice(0, end)}…`).width > maxWidth) end -= 1;
  return `${text.slice(0, end).trimEnd()}…`;
}

const drawTrack =
  (track: Track | null, family: string) => (x: CanvasRenderingContext2D, w: number, h: number) => {
    x.fillStyle = COLORS.speaker;
    x.fillRect(0, 0, w, h);
    if (!track) return;
    x.fillStyle = track.nowPlaying ? COLORS.lampGlow : COLORS.shade;
    x.beginPath();
    x.arc(34, 40, 9, 0, Math.PI * 2);
    x.fill();
    x.textBaseline = 'middle';
    x.textAlign = 'left';
    x.fillStyle = COLORS.paper;
    x.font = `600 44px ${family}`;
    x.fillText(fit(x, track.title, w - 80), 34, 100);
    x.fillStyle = COLORS.shade;
    x.font = `30px ${family}`;
    x.fillText(fit(x, track.artist, w - 80), 34, 156);
  };

const trackTexture = lazy(() => canvasTexture(512, 192, drawTrack(null, monoFamily())));
const trackMaterial = lazy(() => new MeshBasicMaterial({ map: trackTexture(), toneMapped: false }));

function TrackCard({ track }: { track: Track }) {
  const invalidate = useThree((state) => state.invalidate);
  const { title, artist, nowPlaying } = track;

  // Redraw when the track changes, and once more when the web font has loaded.
  useEffect(() => {
    let cancelled = false;
    const family = monoFamily();
    const draw = () => {
      redrawCanvasTexture(trackTexture(), drawTrack({ title, artist, nowPlaying }, family));
      invalidate();
    };
    draw();
    document.fonts
      .load(`600 44px ${family}`)
      .catch(() => [])
      .then(() => {
        if (!cancelled) draw();
      });
    return () => {
      cancelled = true;
    };
  }, [title, artist, nowPlaying, invalidate]);

  return (
    <mesh
      geometry={planeGeometry(0.66, 0.25)}
      material={trackMaterial()}
      position={[0.18, 1.19, 0.6]}
      rotation={[0, HALF_PI, 0]}
    />
  );
}

export function RecordPlayer() {
  const track = useRoomLive((s) => s.live.track) ?? null;
  const vinylRef = useRef<Group>(null);
  useAmbientFrame((_state, delta) => {
    if (vinylRef.current) vinylRef.current.rotation.y -= delta * 3.5;
  });

  const wood = mat(COLORS.woodDark, { roughness: 0.7 });
  const dark = mat(COLORS.woodDeep);
  const foot = mat('#15110c');
  const steel = mat('#9aa3ae', { metalness: 0.6, roughness: 0.3 });
  const speaker = mat(COLORS.speaker);
  const cone = mat('#0b0c0f', { roughness: 0.5 });

  return (
    <group>
      {/* cabinet */}
      <Box size={[1.1, 0.06, 2.4]} at={[0, 1.0, 0]} material={wood} />
      <Box size={[1.1, 0.06, 2.4]} at={[0, 0.14, 0]} material={wood} />
      <Box size={[1.1, 0.92, 0.06]} at={[0, 0.14, -1.17]} material={wood} />
      <Box size={[1.1, 0.92, 0.06]} at={[0, 0.14, 1.17]} material={wood} />
      <Box size={[1.1, 0.92, 0.06]} at={[0, 0.14, 0]} material={wood} />
      <Box size={[0.06, 0.92, 2.4]} at={[-0.52, 0.14, 0]} material={dark} />
      {([-0.45, 0.45] as const).flatMap((sx) =>
        ([-1.1, 1.1] as const).map((sz) => (
          <Box key={`${sx}:${sz}`} size={[0.06, 0.14, 0.06]} at={[sx, 0, sz]} material={foot} />
        )),
      )}
      {/* records in the cabinet */}
      {SLEEVES.map((c, i) => {
        const z = i < 7 ? -1.08 + i * 0.145 : 0.1 + (i - 7) * 0.145;
        return (
          <Box
            key={i}
            size={[0.78, 0.8, 0.03]}
            at={[-0.05, 0.2, z]}
            material={mat(c, { roughness: 0.8 })}
            rotation={[TILTS[i], 0, 0]}
            castShadow={false}
          />
        );
      })}
      {/* turntable */}
      <Box
        size={[0.85, 0.12, 0.95]}
        at={[0, 1.06, -0.45]}
        material={mat(COLORS.windowFrame, { roughness: 0.6 })}
      />
      <group ref={vinylRef} position={[-0.02, 1.18, -0.5]}>
        <Cylinder
          top={0.38}
          bottom={0.38}
          height={0.025}
          segments={40}
          material={mat(COLORS.black, { roughness: 0.35 })}
        />
        <Cylinder top={0.12} bottom={0.12} height={0.028} material={mat(COLORS.red)} />
        <Box size={[0.05, 0.03, 0.03]} at={[0.07, 0.01, 0]} material={mat(COLORS.paper)} />
      </group>
      <Box
        size={[0.03, 0.03, 0.5]}
        at={[0.3, 1.22, -0.36]}
        material={steel}
        rotation={[0, 0.35, 0]}
      />
      <Cylinder top={0.05} bottom={0.05} height={0.08} at={[0.32, 1.18, -0.15]} material={steel} />
      {/* a sleeve leaning on the wall */}
      <Box
        size={[0.04, 0.62, 0.62]}
        at={[-0.42, 1.06, 0.55]}
        material={mat(COLORS.teal)}
        rotation={[0, 0, -0.12]}
      />
      {track ? <TrackCard track={track} /> : null}
      {/* speakers */}
      {SPEAKER_Z.map((sz) => (
        <group key={sz}>
          <Box size={[0.55, 1.25, 0.55]} at={[0, 0, sz]} material={speaker} />
          {CONES.map(([yy, r]) => (
            <mesh
              key={yy}
              geometry={cylinderGeometry(r, r, 0.03, 24)}
              material={cone}
              position={[0.28, yy, sz]}
              rotation={[0, 0, HALF_PI]}
              castShadow
              receiveShadow
            />
          ))}
        </group>
      ))}
    </group>
  );
}
