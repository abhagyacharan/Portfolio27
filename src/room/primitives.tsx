'use client';

import type { ThreeElements } from '@react-three/fiber';
import type { Material } from 'three';
import { boxGeometry, cylinderGeometry } from './geometries';

/**
 * Bottom-anchored building blocks, like the prototype's B() and C(): `at` is [x, y, z] where y is
 * the BOTTOM of the shape, which makes stacking easy. Geometry is shared (see geometries.ts) and
 * the material is passed in (use `mat()` from materials.ts). Shapes cast and receive shadows by
 * default; turn `castShadow` off for flat things on walls and floors.
 */

type MeshProps = Omit<ThreeElements['mesh'], 'geometry' | 'material' | 'position' | 'args'>;
type Vec3 = [number, number, number];

export type BoxProps = MeshProps & {
  /** Width (x), height (y), depth (z). */
  size: Vec3;
  /** Position of the bottom centre. */
  at?: Vec3;
  material: Material | Material[];
};

export function Box({
  size,
  at = [0, 0, 0],
  material,
  castShadow = true,
  receiveShadow = true,
  ...rest
}: BoxProps) {
  const [w, h, d] = size;
  return (
    <mesh
      geometry={boxGeometry(w, h, d)}
      material={material}
      position={[at[0], at[1] + h / 2, at[2]]}
      castShadow={castShadow}
      receiveShadow={receiveShadow}
      {...rest}
    />
  );
}

export type CylinderProps = MeshProps & {
  /** Radius at the top and at the bottom. */
  top: number;
  bottom: number;
  height: number;
  /** Position of the bottom centre. */
  at?: Vec3;
  segments?: number;
  material: Material | Material[];
};

export function Cylinder({
  top,
  bottom,
  height,
  at = [0, 0, 0],
  segments = 28,
  material,
  castShadow = true,
  receiveShadow = true,
  ...rest
}: CylinderProps) {
  return (
    <mesh
      geometry={cylinderGeometry(top, bottom, height, segments)}
      material={material}
      position={[at[0], at[1] + height / 2, at[2]]}
      castShadow={castShadow}
      receiveShadow={receiveShadow}
      {...rest}
    />
  );
}
