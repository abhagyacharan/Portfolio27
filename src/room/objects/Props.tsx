'use client';

import { icosahedronGeometry, sphereGeometry } from '../geometries';
import { COLORS, mat } from '../materials';
import { Box, Cylinder } from '../primitives';

/**
 * Decor on the floor: rug, plant, beanbag, a hoodie, a water bottle and a few cables. Not
 * clickable: world coordinates. Kept clear of the desk (x 0..3, z -5..-2), the bike corner and
 * the shelf and record areas.
 */

const PLANT = { x: 4.25, z: -4.25 };

/** Leaf offsets x, y, z and radius (fixed; the prototype randomised them). */
const LEAVES = [
  [-0.2, 0.9, 0.1, 0.3],
  [0.15, 1.25, -0.2, 0.25],
  [0.25, 0.85, 0.2, 0.28],
  [-0.1, 1.5, 0.05, 0.23],
  [0.0, 1.05, -0.28, 0.32],
  [-0.28, 1.2, -0.12, 0.26],
  [0.1, 1.65, 0.12, 0.22],
  [0.22, 1.4, 0.25, 0.27],
  [-0.15, 0.8, -0.2, 0.3],
] as const;

/** Cable segments on the floor: x, z, length, heading (radians about y). */
const CABLES = [
  [4.55, -1.5, 0.5, 0.2],
  [4.4, -1.05, 0.45, -0.35],
  [4.2, -0.65, 0.4, 0.15],
  [4.05, -0.3, 0.35, 0.6],
] as const;

export function Props() {
  const rug = mat(COLORS.rug, { roughness: 1 });
  const rugInner = mat(COLORS.rugInner, { roughness: 1 });
  const leafLight = mat(COLORS.leafDark, { flatShading: true });
  const leaf = mat(COLORS.leaf, { flatShading: true });
  const hoodie = mat(COLORS.violet, { roughness: 1 });
  const cable = mat(COLORS.black, { roughness: 0.6 });

  return (
    <group>
      {/* rug */}
      <Cylinder
        top={2.5}
        bottom={2.5}
        height={0.02}
        segments={48}
        at={[0.8, 0, 0.4]}
        material={rug}
        castShadow={false}
      />
      <Cylinder
        top={2.1}
        bottom={2.1}
        height={0.022}
        segments={48}
        at={[0.8, 0, 0.4]}
        material={rugInner}
        castShadow={false}
      />
      {/* plant */}
      <Cylinder
        top={0.3}
        bottom={0.24}
        height={0.55}
        at={[PLANT.x, 0, PLANT.z]}
        material={mat(COLORS.pot)}
      />
      {LEAVES.map(([dx, y, dz, r], i) => (
        <mesh
          key={i}
          geometry={icosahedronGeometry(r, 0)}
          material={i % 2 ? leaf : leafLight}
          position={[PLANT.x + dx, y, PLANT.z + dz]}
          castShadow
        />
      ))}
      {/* beanbag */}
      <mesh
        geometry={sphereGeometry(0.8, 24, 18)}
        material={mat(COLORS.beanbag, { roughness: 1 })}
        position={[3.0, 0.45, 1.9]}
        scale={[1, 0.62, 1]}
        castShadow
        receiveShadow
      />
      {/* a hoodie dropped on the floor, in front of the shelf */}
      <group position={[-2.7, 0, 3.3]} rotation={[0, 0.5, 0]}>
        <Box size={[0.75, 0.09, 0.6]} at={[0, 0, 0]} material={hoodie} />
        <Box
          size={[0.22, 0.07, 0.55]}
          at={[-0.34, 0, 0.44]}
          material={hoodie}
          rotation={[0, 0.5, 0]}
        />
        <Box
          size={[0.22, 0.07, 0.55]}
          at={[0.3, 0, -0.5]}
          material={hoodie}
          rotation={[0, -0.4, 0]}
        />
        <mesh
          geometry={sphereGeometry(0.2, 14, 10)}
          material={hoodie}
          position={[0.42, 0.08, 0.12]}
          scale={[1, 0.45, 1.1]}
          castShadow
          receiveShadow
        />
      </group>
      {/* a water bottle by the beanbag */}
      <Cylinder
        top={0.09}
        bottom={0.09}
        height={0.5}
        at={[4.1, 0, 0.9]}
        material={mat(COLORS.teal, { roughness: 0.4, metalness: 0.2 })}
      />
      <Cylinder
        top={0.05}
        bottom={0.06}
        height={0.08}
        at={[4.1, 0.5, 0.9]}
        material={mat(COLORS.metal)}
      />
      {/* a few cables, running along the right wall */}
      {CABLES.map(([x, z, length, heading], i) => (
        <Box
          key={i}
          size={[0.035, 0.025, length]}
          at={[x, 0, z]}
          material={cable}
          rotation={[0, heading, 0]}
          castShadow={false}
        />
      ))}
    </group>
  );
}
