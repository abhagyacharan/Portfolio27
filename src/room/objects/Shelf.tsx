'use client';

import {
  boxGeometry,
  capsuleGeometry,
  cylinderGeometry,
  icosahedronGeometry,
  sphereGeometry,
} from '../geometries';
import { COLORS, mat } from '../materials';
import { Box, Cylinder } from '../primitives';

/**
 * The shelf (opens About): boxes, books, globe, figures, cube, toy car, plant and a camera on
 * top, plus an Accenture lanyard hanging off a shelf edge and a small framed degree. Clickable:
 * Room.tsx wraps it in <Interactive id="shelf">, so coordinates are local to the shelf origin
 * (registry `shelf`).
 */

/** Book colour, thickness, height (fixed; the prototype randomised these). */
const BOOKS = [
  [COLORS.blue, 0.1, 0.62],
  [COLORS.red, 0.12, 0.7],
  ['#e9eef3', 0.09, 0.58],
  [COLORS.yellow, 0.13, 0.78],
  [COLORS.plastic, 0.08, 0.66],
  [COLORS.violet, 0.11, 0.74],
  [COLORS.teal, 0.1, 0.6],
  [COLORS.orange, 0.12, 0.72],
] as const;

const FIGURES = [
  [COLORS.yellow, -0.6],
  [COLORS.pink, -0.25],
] as const;

const LEAVES = [
  [-0.07, 0.04, 0.08],
  [0.08, 0.1, -0.06],
  [0.02, 0.15, 0.1],
  [-0.09, 0.08, -0.1],
  [0.06, 0.02, 0.0],
] as const;

const CUBE_FACES = [
  COLORS.red,
  COLORS.orange,
  COLORS.paper,
  COLORS.yellow,
  COLORS.teal,
  COLORS.blue,
];
const HALF_PI = Math.PI / 2;

export function Shelf() {
  const wood = mat(COLORS.woodLight, { roughness: 0.8 });
  const back = mat('#2a2f3a');
  const stand = mat(COLORS.metal);
  const carBody = mat(COLORS.red, { roughness: 0.35, metalness: 0.3 });
  const wheel = mat('#111111');
  const leaf = mat(COLORS.leaf, { flatShading: true });
  const lens = mat('#2a2f3a', { metalness: 0.5, roughness: 0.3 });
  const violet = mat(COLORS.violet);
  const cubeMats = CUBE_FACES.map((c) => mat(c, { roughness: 0.4 }));

  const books = BOOKS.reduce<{ z: number; items: React.ReactElement[] }>(
    (acc, [c, t, h], i) => ({
      z: acc.z + t + 0.01,
      items: [
        ...acc.items,
        <Box
          key={i}
          size={[0.5, h, t]}
          at={[0, 1.12, acc.z + t / 2]}
          material={mat(c)}
          castShadow={false}
        />,
      ],
    }),
    { z: -0.9, items: [] },
  ).items;

  return (
    <group>
      {/* frame */}
      <Box size={[0.8, 4.2, 0.08]} at={[0, 0, -1.0]} material={wood} />
      <Box size={[0.8, 4.2, 0.08]} at={[0, 0, 1.0]} material={wood} />
      <Box size={[0.04, 4.2, 2.0]} at={[-0.38, 0, 0]} material={back} />
      {[0, 1.05, 2.1, 3.15, 4.15].map((y) => (
        <Box key={y} size={[0.8, 0.07, 2.0]} at={[0, y, 0]} material={wood} />
      ))}
      {/* shelf 0: boxes */}
      <Box size={[0.6, 0.55, 0.7]} at={[0, 0.07, -0.5]} material={mat(COLORS.wallCap)} />
      <Box size={[0.6, 0.45, 0.6]} at={[0, 0.07, 0.45]} material={mat(COLORS.chair)} />
      {/* shelf 1: books and a globe */}
      {books}
      <mesh
        geometry={icosahedronGeometry(0.22, 2)}
        material={mat(COLORS.blue, { flatShading: true })}
        position={[0, 1.44, 0.6]}
        castShadow
      />
      <Cylinder top={0.04} bottom={0.1} height={0.1} at={[0, 1.12, 0.6]} material={stand} />
      {/* shelf 2: figures, a framed degree and a cube */}
      {FIGURES.map(([c, zz]) => (
        <group key={zz}>
          <Cylinder top={0.1} bottom={0.12} height={0.05} at={[0, 2.17, zz]} material={stand} />
          <mesh
            geometry={capsuleGeometry(0.08, 0.18, 4, 12)}
            material={mat(c)}
            position={[0, 2.37, zz]}
            castShadow
          />
          <mesh
            geometry={sphereGeometry(0.09, 16, 16)}
            material={mat(c)}
            position={[0, 2.61, zz]}
            castShadow
          />
        </group>
      ))}
      <group position={[-0.3, 2.17, 0.1]} rotation={[0, 0, -0.14]}>
        <Box size={[0.03, 0.3, 0.4]} material={mat(COLORS.corkFrame)} />
        <Box
          size={[0.02, 0.22, 0.32]}
          at={[0.012, 0.04, 0]}
          material={mat(COLORS.paper, { roughness: 0.6 })}
          castShadow={false}
        />
        <Box size={[0.02, 0.012, 0.2]} at={[0.024, 0.2, 0]} material={stand} castShadow={false} />
        <Box size={[0.02, 0.012, 0.14]} at={[0.024, 0.15, 0]} material={stand} castShadow={false} />
        <mesh
          geometry={cylinderGeometry(0.03, 0.03, 0.01, 12)}
          material={mat(COLORS.red)}
          position={[0.026, 0.08, 0.08]}
          rotation={[0, 0, HALF_PI]}
        />
      </group>
      <mesh
        geometry={boxGeometry(0.28, 0.28, 0.28)}
        material={cubeMats}
        position={[0, 2.31, 0.72]}
        rotation={[0, 0.5, 0]}
        castShadow
      />
      {/* shelf 3: toy car and plant */}
      <group position={[0, 3.22, -0.4]} rotation={[0, 0.3, 0]}>
        <Box size={[0.3, 0.1, 0.6]} material={carBody} />
        <Box size={[0.26, 0.09, 0.3]} at={[0, 0.1, -0.03]} material={carBody} />
        {([-0.15, 0.15] as const).flatMap((wx) =>
          ([-0.2, 0.2] as const).map((wz) => (
            <mesh
              key={`${wx}:${wz}`}
              geometry={cylinderGeometry(0.055, 0.055, 0.04, 14)}
              material={wheel}
              position={[wx, 0.055, wz]}
              rotation={[0, 0, HALF_PI]}
            />
          )),
        )}
      </group>
      <Cylinder
        top={0.14}
        bottom={0.11}
        height={0.22}
        at={[0, 3.22, 0.5]}
        material={mat(COLORS.pot)}
      />
      {LEAVES.map(([dx, dy, dz], i) => (
        <mesh
          key={i}
          geometry={icosahedronGeometry(0.12, 0)}
          material={leaf}
          position={[dx, 3.5 + dy, 0.5 + dz]}
          castShadow
        />
      ))}
      {/* the Accenture lanyard, hanging from the front edge of the shelf above */}
      <Box size={[0.012, 0.7, 0.05]} at={[0.41, 2.45, 0.85]} material={violet} castShadow={false} />
      <Box
        size={[0.02, 0.28, 0.2]}
        at={[0.41, 2.2, 0.85]}
        material={mat(COLORS.paper, { roughness: 0.5 })}
      />
      <Box size={[0.025, 0.07, 0.2]} at={[0.41, 2.41, 0.85]} material={violet} castShadow={false} />
      {/* top: a camera */}
      <Box
        size={[0.32, 0.2, 0.45]}
        at={[0, 4.22, 0]}
        material={mat('#1a1d24', { roughness: 0.5 })}
      />
      <mesh
        geometry={cylinderGeometry(0.09, 0.09, 0.12, 20)}
        material={lens}
        position={[0.2, 4.32, 0]}
        rotation={[0, 0, HALF_PI]}
        castShadow
      />
    </group>
  );
}
