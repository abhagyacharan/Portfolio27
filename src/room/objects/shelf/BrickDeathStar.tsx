'use client';

import { DoubleSide, Euler, Matrix4, SphereGeometry } from 'three';
import {
  cylinderGeometry,
  mergedGeometry,
  roundedBoxGeometry,
  sharedGeometry,
  torusGeometry,
  type MergePart,
} from '../../geometries';
import { COLORS, mat } from '../../materials';

/**
 * A brick-built battle station (the Death Star, evoked by shape only; no marks): a faceted grey
 * ball with an equatorial trench, panel lines, raised plates and the concave dish in its upper
 * half, on a small studded stand. Local origin on the ground under the stand; the dish faces +z
 * turned `DISH.yaw` towards +x. Built from shared and merged geometries: eight draw calls.
 */

const R = 0.26;
/** The stand under the ball (height of the foot plate and column together). */
const STAND = 0.1;
/** The ball's centre above the ground. */
const CY = STAND + R - 0.02;

const DISH = {
  /** Angular radius of the hole the dish sits in (radians from its axis). */
  angle: 0.36,
  /** Radius of the sphere the bowl is cut from (smaller = deeper). */
  bowl: 0.13,
  /** Latitude of the dish's centre (radians above the equator). */
  lat: 0.5,
  /** Turn of the dish's direction around y (from +z towards +x). */
  yaw: 0.38,
} as const;
/** Hull segments; the bowl uses the same count so their rims meet vertex to vertex. */
const SEGMENTS = 30;

/** The hull: a sphere with a round hole at its pole (+y). The pole is tilted onto the dish. */
const hullGeometry = () =>
  sharedGeometry(
    'ds:hull',
    () => new SphereGeometry(R, SEGMENTS, 18, 0, Math.PI * 2, DISH.angle, Math.PI - DISH.angle),
  );

/** The bowl: a shallow cap of a smaller sphere, hollow side out, its rim on the hole's edge. */
const bowlGeometry = () =>
  sharedGeometry('ds:bowl', () => {
    const rim = R * Math.sin(DISH.angle);
    const half = Math.asin(rim / DISH.bowl);
    const bowl = new SphereGeometry(DISH.bowl, SEGMENTS, 5, 0, Math.PI * 2, Math.PI - half, half);
    bowl.translate(0, DISH.bowl * Math.cos(half) + R * Math.cos(DISH.angle), 0);
    return bowl;
  });

/** Depth of the bowl's centre along the dish axis (for the emitter). */
const bowlBottom = () => {
  const rim = R * Math.sin(DISH.angle);
  const half = Math.asin(rim / DISH.bowl);
  return R * Math.cos(DISH.angle) - DISH.bowl * (1 - Math.cos(half));
};

/**
 * Panel lines: rings round the ball at these latitudes, like the courses of a brick build. Rings
 * that would cross the dish leave a gap round it.
 */
const RINGS = [0.3, 0.62, 0.95, 1.25, -0.3, -0.62, -0.95, -1.25] as const;
/** The dish's angular radius plus a margin, for the gaps in the rings. */
const DISH_CLEAR = DISH.angle + 0.07;

/** Half the longitude a ring at `lat` leaves out round the dish (0 when it misses it). */
function ringGap(lat: number): number {
  const c =
    (Math.cos(DISH_CLEAR) - Math.sin(lat) * Math.sin(DISH.lat)) /
    (Math.cos(lat) * Math.cos(DISH.lat));
  return c >= 1 ? 0 : Math.acos(Math.max(-1, c));
}

/**
 * Raised plates between the rings: [latitude, longitude, width, height, darker]. Longitude runs
 * from +z (the dish) towards +x; the camera looks from about +0.4.
 */
const PLATES = [
  [0.16, 0.95, 0.06, 0.03, false],
  [0.16, 1.65, 0.05, 0.03, true],
  [0.16, 2.4, 0.06, 0.03, false],
  [0.16, -0.8, 0.05, 0.03, false],
  [0.46, 1.1, 0.05, 0.035, false],
  [0.46, 1.9, 0.06, 0.035, false],
  [0.46, -0.95, 0.05, 0.035, true],
  [0.78, 0.75, 0.045, 0.035, true],
  [0.78, 1.5, 0.05, 0.035, false],
  [0.78, -0.6, 0.04, 0.035, false],
  [1.1, 0.3, 0.04, 0.03, false],
  [1.1, 1.4, 0.035, 0.03, true],
  [-0.16, 0.2, 0.06, 0.03, false],
  [-0.16, 0.85, 0.05, 0.03, true],
  [-0.16, 1.5, 0.06, 0.03, false],
  [-0.16, -0.5, 0.05, 0.03, false],
  [-0.16, 2.2, 0.05, 0.03, false],
  [-0.46, 0.5, 0.06, 0.035, false],
  [-0.46, 1.2, 0.05, 0.035, false],
  [-0.46, -0.2, 0.05, 0.035, true],
  [-0.46, 1.9, 0.05, 0.035, false],
  [-0.78, 0.1, 0.05, 0.035, false],
  [-0.78, 0.9, 0.045, 0.035, true],
  [-0.78, 1.6, 0.05, 0.035, false],
  [-1.1, 0.6, 0.04, 0.03, false],
] as const;

const scratch = new Matrix4();
const tilt = new Matrix4();
const euler = new Euler();

/** The plates in one tone, lying on the ball's surface. */
const platesGeometry = (darker: boolean) =>
  mergedGeometry(`ds:plates:${darker}`, () =>
    PLATES.filter((plate) => plate[4] === darker).map(([lat, lon, w, h]): MergePart => {
      // y up onto the surface normal: tilt towards +z by (pi/2 - lat), then turn by lon.
      scratch.makeRotationY(lon).multiply(tilt.makeRotationX(Math.PI / 2 - lat));
      euler.setFromRotationMatrix(scratch);
      const r = R + 0.002;
      return {
        geometry: roundedBoxGeometry(w, 0.012, h, 0.004, 1),
        position: [
          r * Math.cos(lat) * Math.sin(lon),
          CY + r * Math.sin(lat),
          r * Math.cos(lat) * Math.cos(lon),
        ],
        rotation: [euler.x, euler.y, euler.z],
      };
    }),
  );

/** The trench, the panel-line rings and the stand's foot and column, in the darker grey. */
const darkGeometry = () =>
  mergedGeometry('ds:dark', () => {
    const parts: MergePart[] = [
      // equatorial trench: a dark band, a hair proud of the hull
      { geometry: cylinderGeometry(R + 0.003, R + 0.003, 0.026, 40), position: [0, CY, 0] },
      // stand: a square foot plate with four studs, and a short column
      { geometry: roundedBoxGeometry(0.2, 0.03, 0.2, 0.006, 1), position: [0, 0.015, 0] },
      { geometry: cylinderGeometry(0.045, 0.06, 0.08, 18), position: [0, 0.07, 0] },
    ];
    for (const lat of RINGS) {
      const gap = Math.round(ringGap(lat) * 1000) / 1000;
      // The torus starts at its +x and runs towards +y, which the turn below puts at +z (the
      // dish), so start just past the gap and run round to its other side.
      parts.push({
        geometry: torusGeometry(
          Math.round(R * Math.cos(lat) * 1000) / 1000,
          0.003,
          4,
          44,
          Math.PI * 2 - 2 * gap,
        ),
        position: [0, CY + R * Math.sin(lat), 0],
        rotation: [Math.PI / 2, 0, Math.PI / 2 + gap],
      });
    }
    for (const [x, z] of [
      [-0.065, -0.065],
      [-0.065, 0.065],
      [0.065, -0.065],
      [0.065, 0.065],
    ]) {
      parts.push({ geometry: cylinderGeometry(0.018, 0.018, 0.014, 12), position: [x, 0.037, z] });
    }
    return parts;
  });

export function BrickDeathStar() {
  const hull = mat(COLORS.line, { roughness: 0.6, flatShading: true });
  const dark = mat(COLORS.greyMid, { roughness: 0.6 });
  const mid = mat(COLORS.lineStrong, { roughness: 0.6 });
  const bowl = mat(COLORS.greyMid, { roughness: 0.55, side: DoubleSide });
  const lens = mat(COLORS.inkSoft, { roughness: 0.4 });
  return (
    <group rotation={[0, DISH.yaw, 0]}>
      {/* the hull and its dish share a frame whose +y is the dish's axis */}
      <group position={[0, CY, 0]} rotation={[Math.PI / 2 - DISH.lat, 0, 0]}>
        <mesh geometry={hullGeometry()} material={hull} castShadow receiveShadow />
        <mesh geometry={bowlGeometry()} material={bowl} receiveShadow />
        <mesh
          geometry={cylinderGeometry(0.012, 0.016, 0.02, 12)}
          material={lens}
          position={[0, bowlBottom() + 0.008, 0]}
        />
      </group>
      <mesh geometry={darkGeometry()} material={dark} castShadow receiveShadow />
      <mesh geometry={platesGeometry(false)} material={mid} receiveShadow />
      <mesh geometry={platesGeometry(true)} material={dark} receiveShadow />
    </group>
  );
}
