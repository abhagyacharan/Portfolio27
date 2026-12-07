'use client';

import { useRef } from 'react';
import type { Group } from 'three';
import { useAmbientFrame } from '../ambient';
import { cylinderGeometry } from '../geometries';
import { COLORS, mat } from '../materials';
import { Box, Cylinder } from '../primitives';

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

export function RecordPlayer() {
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
