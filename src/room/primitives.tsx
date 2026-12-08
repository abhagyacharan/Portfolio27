'use client';

import type { ThreeElements } from '@react-three/fiber';
import { MeshBasicMaterial, type Material } from 'three';
import { boxGeometry, cylinderGeometry, planeGeometry, roundedBoxGeometry } from './geometries';
import { COLORS } from './materials';
import { canvasTexture, lazy } from './textures';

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

export type RoundedBoxProps = BoxProps & {
  /** Edge radius (small: the room's bevels are subtle). */
  radius?: number;
};

/** A bottom-anchored box with small rounded edges. */
export function RoundedBox({
  size,
  at = [0, 0, 0],
  radius = 0.025,
  material,
  castShadow = true,
  receiveShadow = true,
  ...rest
}: RoundedBoxProps) {
  const [w, h, d] = size;
  return (
    <mesh
      geometry={roundedBoxGeometry(w, h, d, radius)}
      material={material}
      position={[at[0], at[1] + h / 2, at[2]]}
      castShadow={castShadow}
      receiveShadow={receiveShadow}
      {...rest}
    />
  );
}

/* Soft contact shadows: a blurred ink ellipse under an object, so things sit on the floor without
   a hard shadow map edge. One texture, one material per opacity, shared by every user. */

const blobTexture = lazy(() =>
  canvasTexture(128, 128, (x, w, h) => {
    const g = x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    g.addColorStop(0, 'rgba(0,0,0,1)');
    g.addColorStop(0.45, 'rgba(0,0,0,.7)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, w, h);
  }),
);

const blobMaterials = new Map<number, MeshBasicMaterial>();

function blobMaterial(opacity: number): MeshBasicMaterial {
  let material = blobMaterials.get(opacity);
  if (!material) {
    material = new MeshBasicMaterial({
      color: COLORS.ink,
      map: blobTexture(),
      transparent: true,
      opacity,
      depthWrite: false,
    });
    blobMaterials.set(opacity, material);
  }
  return material;
}

/** Raycast that never hits: shadows never take a click or a hover. */
const noRaycast = () => {};

export type SoftShadowProps = {
  /** Centre on the floor ([x, y, z]; y is the floor height). */
  at: Vec3;
  /** Width (x) and depth (z) of the ellipse, before `rotationY`. */
  size: [number, number];
  opacity?: number;
  rotationY?: number;
};

/** A soft contact shadow on the floor under an object. */
export function SoftShadow({ at, size, opacity = 0.18, rotationY = 0 }: SoftShadowProps) {
  return (
    <mesh
      geometry={planeGeometry(1, 1)}
      material={blobMaterial(opacity)}
      position={[at[0], at[1] + 0.006, at[2]]}
      rotation={[-Math.PI / 2, 0, rotationY]}
      scale={[size[0], size[1], 1]}
      raycast={noRaycast}
      renderOrder={1}
    />
  );
}
