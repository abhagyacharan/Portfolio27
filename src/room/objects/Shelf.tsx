'use client';

import type { ReactElement } from 'react';
import {
  boxGeometry,
  cylinderGeometry,
  icosahedronGeometry,
  mergedGeometry,
  roundedBoxGeometry,
  sphereGeometry,
  torusGeometry,
  type MergePart,
} from '../geometries';
import { COLORS, darkMetal, mat, metal } from '../materials';
import { Box, Cylinder, RoundedBox, SoftShadow } from '../primitives';

/**
 * The shelf (opens About, the home page): a paper bookcase of four cubes. Books and a globe,
 * a framed degree, a puzzle cube and the work lanyard, a camera and a small plant, two storage
 * boxes; a brick-built F1 car on top (generic studded bricks, no brand). Clickable: Room.tsx wraps
 * it in <Interactive id="shelf">, so coordinates are local to the shelf origin (registry `shelf`):
 * the shelf runs along z, its back against the left wall at x -0.4, its open front towards +x.
 */

/** Book colour, thickness, height (fixed). */
const BOOKS = [
  [COLORS.field, 0.1, 0.62],
  [COLORS.ink, 0.12, 0.7],
  [COLORS.paper, 0.09, 0.58],
  [COLORS.fieldTint, 0.13, 0.76],
  [COLORS.inkSoft, 0.08, 0.66],
  [COLORS.fieldHi, 0.11, 0.72],
  [COLORS.lineStrong, 0.1, 0.6],
  [COLORS.fieldDeep, 0.12, 0.7],
] as const;

const LEAVES = [
  [-0.06, 0.05, 0.07, 0.11],
  [0.07, 0.1, -0.05, 0.1],
  [0.02, 0.17, 0.08, 0.09],
  [-0.07, 0.11, -0.08, 0.09],
] as const;

const CUBE_FACES = [
  COLORS.field,
  COLORS.paper,
  COLORS.ink,
  COLORS.fieldTint,
  COLORS.fieldHi,
  COLORS.paperSunk,
];
const HALF_PI = Math.PI / 2;

/* --- the brick F1 car --- */

/** Stud pitch, plate and brick heights (world units). */
const P = 0.06;
const PLATE = 0.024;
const STUD = { radius: 0.018, height: 0.014 } as const;

type BrickColour = 'body' | 'trim' | 'dark';

/** One brick or plate: colour, x range (along the car, nose at +x), y range, z range, studs on top. */
type Brick = readonly [BrickColour, number, number, number, number, number, number, boolean];

const W = P / 2;
const BRICKS: readonly Brick[] = [
  // floor plate
  ['dark', -0.54, 0.48, 0.06, 0.06 + PLATE, -0.15, 0.15, false],
  // monocoque, nose, airbox, sidepods
  ['body', -0.42, 0.3, 0.084, 0.156, -0.12, 0.12, false],
  ['body', 0.3, 0.6, 0.084, 0.084 + 2 * PLATE, -0.06, 0.06, true],
  ['body', -0.36, 0.0, 0.156, 0.228, -0.06, 0.06, true],
  ['body', -0.24, 0.12, 0.084, 0.144, 0.12, 0.24, true],
  ['body', -0.24, 0.12, 0.084, 0.144, -0.24, -0.12, true],
  // cockpit surround and the tub in front of it
  ['dark', 0.0, 0.18, 0.156, 0.156 + PLATE, -0.06, 0.06, false],
  ['body', 0.18, 0.3, 0.156, 0.156 + PLATE, -0.12, 0.12, true],
  ['trim', 0.0, 0.18, 0.156, 0.156 + PLATE, 0.06, 0.12, true],
  ['trim', 0.0, 0.18, 0.156, 0.156 + PLATE, -0.12, -0.06, true],
  // front wing with end plates
  ['trim', 0.54, 0.66, 0.05, 0.05 + PLATE, -0.24, 0.24, true],
  ['dark', 0.48, 0.66, 0.05, 0.12, 0.24, 0.27, false],
  ['dark', 0.48, 0.66, 0.05, 0.12, -0.27, -0.24, false],
  // rear wing: pylon, two plates, end plates
  ['dark', -0.57, -0.51, 0.084, 0.26, -0.03, 0.03, false],
  ['trim', -0.6, -0.48, 0.26, 0.26 + PLATE, -0.21, 0.21, true],
  ['body', -0.6, -0.48, 0.2, 0.2 + PLATE, -0.21, 0.21, false],
  ['dark', -0.63, -0.45, 0.13, 0.31, 0.21, 0.24, false],
  ['dark', -0.63, -0.45, 0.13, 0.31, -0.24, -0.21, false],
];

/** Wheels: x of the axle, z of the wheel's centre. */
const CAR_WHEELS = [
  [0.36, 0.25],
  [0.36, -0.25],
  [-0.39, 0.26],
  [-0.39, -0.26],
] as const;
const CAR_WHEEL = { radius: 0.075, width: 0.08 } as const;

/** Studs on a brick's top, on the stud grid, centred in it. */
function studs(brick: Brick): MergePart[] {
  const [, x0, x1, , y1, z0, z1] = brick;
  const nx = Math.max(1, Math.round((x1 - x0) / P));
  const nz = Math.max(1, Math.round((z1 - z0) / P));
  const parts: MergePart[] = [];
  for (let i = 0; i < nx; i++) {
    for (let k = 0; k < nz; k++) {
      parts.push({
        geometry: cylinderGeometry(STUD.radius, STUD.radius, STUD.height, 12),
        position: [x0 + W + i * P, y1 + STUD.height / 2, z0 + W + k * P],
      });
    }
  }
  return parts;
}

/** All bricks of one colour (with their studs, and the tyres for `dark`) as one geometry. */
const carGeometry = (colour: BrickColour) =>
  mergedGeometry(`f1:${colour}`, () => {
    const parts: MergePart[] = [];
    for (const brick of BRICKS) {
      if (brick[0] !== colour) continue;
      const [, x0, x1, y0, y1, z0, z1, hasStuds] = brick;
      parts.push({
        // Shrunk a hair so neighbouring bricks show a seam.
        geometry: roundedBoxGeometry(
          Math.round((x1 - x0 - 0.004) * 1000) / 1000,
          Math.round((y1 - y0 - 0.002) * 1000) / 1000,
          Math.round((z1 - z0 - 0.004) * 1000) / 1000,
          0.004,
          1,
        ),
        position: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2],
      });
      if (hasStuds) parts.push(...studs(brick));
    }
    if (colour === 'dark') {
      for (const [x, z] of CAR_WHEELS) {
        parts.push({
          geometry: cylinderGeometry(CAR_WHEEL.radius, CAR_WHEEL.radius, CAR_WHEEL.width, 20),
          position: [x, CAR_WHEEL.radius, z],
          rotation: [HALF_PI, 0, 0],
        });
      }
    }
    if (colour === 'trim') {
      // hubs, and the driver's helmet (a round 1x1 brick) in the cockpit
      for (const [x, z] of CAR_WHEELS) {
        parts.push({
          geometry: cylinderGeometry(0.036, 0.036, CAR_WHEEL.width + 0.006, 14),
          position: [x, CAR_WHEEL.radius, z],
          rotation: [HALF_PI, 0, 0],
        });
      }
      parts.push({
        geometry: cylinderGeometry(0.032, 0.032, 0.05, 14),
        position: [0.09, 0.156 + PLATE + 0.025, 0],
      });
    }
    return parts;
  });

/** The brick-built F1 car: low and long, front and rear wings, four wheels, a cockpit. */
function BrickCar() {
  const body = mat(COLORS.field, { roughness: 0.35 });
  const trim = mat(COLORS.paper, { roughness: 0.35 });
  const dark = mat(COLORS.ink, { roughness: 0.45 });
  return (
    <group>
      <mesh geometry={carGeometry('body')} material={body} castShadow receiveShadow />
      <mesh geometry={carGeometry('trim')} material={trim} castShadow receiveShadow />
      <mesh geometry={carGeometry('dark')} material={dark} castShadow receiveShadow />
    </group>
  );
}

/** A small mirrorless camera, its lens towards the room. */
function Camera() {
  const body = mat(COLORS.ink, { roughness: 0.55 });
  const top = mat(COLORS.lineStrong, { roughness: 0.4, metalness: 0.5 });
  const glass = mat(COLORS.fieldDeep, { roughness: 0.1, metalness: 0.4 });
  return (
    <group>
      <RoundedBox size={[0.16, 0.18, 0.3]} at={[0, 0, 0]} radius={0.025} material={body} />
      <RoundedBox size={[0.13, 0.04, 0.2]} at={[0, 0.17, -0.03]} radius={0.012} material={top} />
      <RoundedBox
        size={[0.07, 0.17, 0.08]}
        at={[0.08, 0.005, 0.11]}
        radius={0.03}
        material={body}
      />
      <mesh
        geometry={cylinderGeometry(0.07, 0.07, 0.14, 24)}
        material={darkMetal()}
        position={[0.14, 0.09, -0.03]}
        rotation={[0, 0, HALF_PI]}
        castShadow
      />
      <mesh
        geometry={torusGeometry(0.066, 0.008, 6, 24)}
        material={metal()}
        position={[0.2, 0.09, -0.03]}
        rotation={[0, HALF_PI, 0]}
      />
      <mesh
        geometry={cylinderGeometry(0.055, 0.055, 0.01, 24)}
        material={glass}
        position={[0.212, 0.09, -0.03]}
        rotation={[0, 0, HALF_PI]}
      />
    </group>
  );
}

export function Shelf() {
  const frame = mat(COLORS.paper, { roughness: 0.75 });
  const back = mat(COLORS.fieldTint, { roughness: 0.9 });
  const leaf = mat(COLORS.leaf, { flatShading: true });
  const pot = mat(COLORS.paperAlt, { roughness: 0.6 });
  const ink = mat(COLORS.ink, { roughness: 0.6 });
  const cubeMats = CUBE_FACES.map((c) => mat(c, { roughness: 0.4 }));

  const books: ReactElement[] = [];
  let z = -0.9;
  BOOKS.forEach(([c, t, h], i) => {
    books.push(
      <RoundedBox
        key={i}
        size={[0.5, h, t]}
        at={[0, 1.12, z + t / 2]}
        radius={0.012}
        material={mat(c, { roughness: 0.7 })}
        castShadow={false}
      />,
    );
    z += t + 0.012;
  });

  return (
    <group>
      <SoftShadow at={[0.1, 0, 0]} size={[1.2, 2.5]} opacity={0.2} />
      {/* frame: two sides, the back, five boards */}
      <RoundedBox size={[0.8, 4.22, 0.07]} at={[0, 0, -1.0]} radius={0.015} material={frame} />
      <RoundedBox size={[0.8, 4.22, 0.07]} at={[0, 0, 1.0]} radius={0.015} material={frame} />
      <Box size={[0.03, 4.15, 1.94]} at={[-0.38, 0.03, 0]} material={back} castShadow={false} />
      {[0, 1.05, 2.1, 3.15, 4.15].map((y) => (
        <RoundedBox
          key={y}
          size={[0.8, 0.07, 2.06]}
          at={[0, y, 0]}
          radius={0.015}
          material={frame}
        />
      ))}

      {/* cube 0: two storage boxes */}
      <RoundedBox
        size={[0.6, 0.55, 0.7]}
        at={[0, 0.07, -0.5]}
        radius={0.03}
        material={mat(COLORS.paperSunk)}
      />
      <RoundedBox
        size={[0.6, 0.45, 0.6]}
        at={[0, 0.07, 0.45]}
        radius={0.03}
        material={mat(COLORS.inkSoft)}
      />
      <Box size={[0.02, 0.06, 0.2]} at={[0.305, 0.36, -0.5]} material={ink} castShadow={false} />

      {/* cube 1: books and a globe */}
      {books}
      <mesh
        geometry={sphereGeometry(0.21, 28, 20)}
        material={mat(COLORS.fieldTint, { roughness: 0.5 })}
        position={[0, 1.44, 0.6]}
        castShadow
      />
      <mesh
        geometry={torusGeometry(0.235, 0.01, 6, 36, Math.PI)}
        material={metal()}
        position={[0, 1.44, 0.6]}
        rotation={[0, 0, -0.4]}
      />
      <Cylinder top={0.04} bottom={0.1} height={0.08} at={[0, 1.12, 0.6]} material={ink} />

      {/* cube 2: a framed degree, a puzzle cube, the lanyard hanging off the board above */}
      <group position={[-0.3, 2.17, -0.3]} rotation={[0, 0, -0.14]}>
        <Box size={[0.03, 0.34, 0.44]} material={ink} />
        <Box
          size={[0.02, 0.26, 0.36]}
          at={[0.012, 0.04, 0]}
          material={mat(COLORS.paper, { roughness: 0.6 })}
          castShadow={false}
        />
        <Box
          size={[0.02, 0.012, 0.22]}
          at={[0.024, 0.22, 0]}
          material={mat(COLORS.lineStrong)}
          castShadow={false}
        />
        <Box
          size={[0.02, 0.012, 0.16]}
          at={[0.024, 0.17, 0]}
          material={mat(COLORS.line)}
          castShadow={false}
        />
        <mesh
          geometry={cylinderGeometry(0.03, 0.03, 0.01, 16)}
          material={mat(COLORS.field)}
          position={[0.026, 0.09, 0.1]}
          rotation={[0, 0, HALF_PI]}
        />
      </group>
      <mesh
        geometry={boxGeometry(0.26, 0.26, 0.26)}
        material={cubeMats}
        position={[0.02, 2.3, 0.6]}
        rotation={[0, 0.5, 0]}
        castShadow
      />
      <Box
        size={[0.012, 0.66, 0.05]}
        at={[0.41, 2.49, 0.15]}
        material={mat(COLORS.field)}
        castShadow={false}
      />
      <RoundedBox
        size={[0.02, 0.26, 0.19]}
        at={[0.41, 2.24, 0.15]}
        radius={0.008}
        material={mat(COLORS.paper, { roughness: 0.5 })}
      />
      <Box size={[0.024, 0.05, 0.12]} at={[0.41, 2.44, 0.15]} material={ink} castShadow={false} />

      {/* cube 3: the camera and a small plant */}
      <group position={[0.02, 3.22, -0.45]} rotation={[0, 0.35, 0]}>
        <Camera />
      </group>
      <Cylinder top={0.12} bottom={0.1} height={0.2} at={[0, 3.22, 0.5]} material={pot} />
      {LEAVES.map(([dx, dy, dz, r], i) => (
        <mesh
          key={i}
          geometry={icosahedronGeometry(r, 1)}
          material={leaf}
          position={[dx, 3.5 + dy, 0.5 + dz]}
          castShadow
        />
      ))}

      {/* top: the brick-built F1 car, nose towards the room's front */}
      <group position={[0.02, 4.22, 0.1]} rotation={[0, -HALF_PI, 0]}>
        <SoftShadow at={[0, 0, 0]} size={[1.35, 0.6]} opacity={0.22} />
        <BrickCar />
      </group>
    </group>
  );
}
