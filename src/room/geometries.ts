import {
  BoxGeometry,
  CapsuleGeometry,
  ConeGeometry,
  CylinderGeometry,
  Euler,
  IcosahedronGeometry,
  Matrix4,
  PlaneGeometry,
  SphereGeometry,
  TorusGeometry,
  type BufferGeometry,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/**
 * Shared geometries: the same arguments give the same instance, so repeated props (books, legs,
 * leaves) share one buffer on the GPU. They are never disposed; there are only a few hundred
 * small ones and the room keeps them for its lifetime.
 */
const cache = new Map<string, BufferGeometry>();

export function sharedGeometry<T extends BufferGeometry>(key: string, create: () => T): T {
  let geometry = cache.get(key);
  if (!geometry) {
    geometry = create();
    cache.set(key, geometry);
  }
  return geometry as T;
}

export const boxGeometry = (w: number, h: number, d: number) =>
  sharedGeometry(`box:${w}:${h}:${d}`, () => new BoxGeometry(w, h, d));

export const cylinderGeometry = (top: number, bottom: number, height: number, segments = 28) =>
  sharedGeometry(
    `cyl:${top}:${bottom}:${height}:${segments}`,
    () => new CylinderGeometry(top, bottom, height, segments),
  );

export const coneGeometry = (radius: number, height: number, segments = 24, open = false) =>
  sharedGeometry(
    `cone:${radius}:${height}:${segments}:${open}`,
    () => new ConeGeometry(radius, height, segments, 1, open),
  );

export const sphereGeometry = (radius: number, width = 16, height = 12) =>
  sharedGeometry(
    `sphere:${radius}:${width}:${height}`,
    () => new SphereGeometry(radius, width, height),
  );

export const icosahedronGeometry = (radius: number, detail = 0) =>
  sharedGeometry(`ico:${radius}:${detail}`, () => new IcosahedronGeometry(radius, detail));

export const capsuleGeometry = (radius: number, length: number, capSegments = 4, radial = 12) =>
  sharedGeometry(
    `capsule:${radius}:${length}:${capSegments}:${radial}`,
    () => new CapsuleGeometry(radius, length, capSegments, radial),
  );

export const planeGeometry = (w: number, h: number) =>
  sharedGeometry(`plane:${w}:${h}`, () => new PlaneGeometry(w, h));

/** A box with small rounded edges (the room's "small bevels"). */
export const roundedBoxGeometry = (w: number, h: number, d: number, radius = 0.025, segments = 2) =>
  sharedGeometry(
    `rbox:${w}:${h}:${d}:${radius}:${segments}`,
    () => new RoundedBoxGeometry(w, h, d, segments, radius),
  );

export const torusGeometry = (
  radius: number,
  tube: number,
  radialSegments = 10,
  tubularSegments = 32,
  arc = Math.PI * 2,
) =>
  sharedGeometry(
    `torus:${radius}:${tube}:${radialSegments}:${tubularSegments}:${arc}`,
    () => new TorusGeometry(radius, tube, radialSegments, tubularSegments, arc),
  );

/** One piece of a merged geometry: a shared geometry and where it goes. */
export type MergePart = {
  geometry: BufferGeometry;
  position?: readonly [number, number, number];
  rotation?: readonly [number, number, number];
  scale?: readonly [number, number, number];
};

const scratchMatrix = new Matrix4();
const stepMatrix = new Matrix4();
const scratchEuler = new Euler();

/**
 * Many small parts drawn as one mesh (studs, fins, spokes): one draw call instead of dozens.
 * Built once per key (never per render).
 */
export function mergedGeometry(key: string, parts: () => readonly MergePart[]): BufferGeometry {
  return sharedGeometry(`merged:${key}`, () => {
    const list = parts();
    // mergeGeometries needs all parts indexed or none (extrusions are not indexed).
    const indexed = list.every(({ geometry }) => geometry.index !== null);
    const placed = list.map(({ geometry, position, rotation, scale }) => {
      const copy = indexed || !geometry.index ? geometry.clone() : geometry.toNonIndexed();
      scratchMatrix.identity();
      if (scale) scratchMatrix.makeScale(scale[0], scale[1], scale[2]);
      if (rotation) {
        scratchEuler.set(rotation[0], rotation[1], rotation[2]);
        scratchMatrix.premultiply(stepMatrix.makeRotationFromEuler(scratchEuler));
      }
      if (position) {
        scratchMatrix.premultiply(
          stepMatrix.makeTranslation(position[0], position[1], position[2]),
        );
      }
      copy.applyMatrix4(scratchMatrix);
      return copy;
    });
    const merged = mergeGeometries(placed, false);
    for (const geometry of placed) geometry.dispose();
    if (!merged) throw new Error(`mergedGeometry(${key}): parts have different attributes`);
    return merged;
  });
}
