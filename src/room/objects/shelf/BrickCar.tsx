'use client';

import {
  cylinderGeometry,
  mergedGeometry,
  roundedBoxGeometry,
  type MergePart,
} from '../../geometries';
import { COLORS, mat } from '../../materials';

/**
 * A brick-built F1 car (generic studded bricks, no brand): low and long, front and rear wings,
 * four wheels, a cockpit with the driver's helmet and a halo. Local origin on the ground under
 * the middle of the car, nose towards +x. Three draw calls (one merged mesh per colour).
 */

/** Stud pitch, plate and brick heights (world units). */
const P = 0.06;
const PLATE = 0.024;
const STUD = { radius: 0.018, height: 0.014 } as const;
const HALF_PI = Math.PI / 2;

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
  // sidepod tops: a paper stripe along each
  ['trim', -0.24, 0.06, 0.144, 0.144 + PLATE, 0.12, 0.18, false],
  ['trim', -0.24, 0.06, 0.144, 0.144 + PLATE, -0.18, -0.12, false],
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
      // the halo over the cockpit: a U-shaped hoop on two rear posts and a front pillar
      const bar = roundedBoxGeometry(0.13, 0.012, 0.012, 0.004, 1);
      const post = roundedBoxGeometry(0.012, 0.08, 0.012, 0.004, 1);
      parts.push(
        { geometry: bar, position: [0.07, 0.262, 0.05] },
        { geometry: bar, position: [0.07, 0.262, -0.05] },
        { geometry: roundedBoxGeometry(0.012, 0.012, 0.112, 0.004, 1), position: [0.13, 0.262, 0] },
        { geometry: post, position: [0.01, 0.222, 0.05] },
        { geometry: post, position: [0.01, 0.222, -0.05] },
        { geometry: post, position: [0.15, 0.222, 0] },
      );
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

export function BrickCar() {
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
