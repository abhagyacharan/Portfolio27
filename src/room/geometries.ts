import {
  BoxGeometry,
  CapsuleGeometry,
  ConeGeometry,
  CylinderGeometry,
  IcosahedronGeometry,
  PlaneGeometry,
  SphereGeometry,
  type BufferGeometry,
} from 'three';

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
