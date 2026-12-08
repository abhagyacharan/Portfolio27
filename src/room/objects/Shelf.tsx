'use client';

import {
  cylinderGeometry,
  icosahedronGeometry,
  sphereGeometry,
  torusGeometry,
} from '../geometries';
import { COLORS, mat, metal } from '../materials';
import { Box, Cylinder, RoundedBox, SoftShadow } from '../primitives';
import { BrickCar } from './shelf/BrickCar';
import { BrickDeathStar } from './shelf/BrickDeathStar';
import { Books, BOOK_STACK } from './shelf/Books';
import { PUZZLE_CUBE_SIZE, PuzzleCube } from './shelf/PuzzleCube';
import { RangefinderCamera } from './shelf/RangefinderCamera';

/**
 * The shelf (opens About, the home page): a paper bookcase of four cubes. From the bottom: two
 * storage boxes; books (a row, two leaning, a short stack with a 3×3 puzzle cube on it); a framed
 * degree, a globe and the work lanyard; a retro rangefinder camera and a small plant. On top, two
 * brick-built models (generic studded bricks, no brand): an F1 car and the Death Star on its
 * stand. The props live in ./shelf/. Clickable: Room.tsx wraps it in <Interactive id="shelf">, so
 * coordinates are local to the shelf origin (registry `shelf`): the shelf runs along z, its back
 * against the left wall at x -0.4, its open front towards +x.
 */

const LEAVES = [
  [-0.06, 0.05, 0.07, 0.11],
  [0.07, 0.1, -0.05, 0.1],
  [0.02, 0.17, 0.08, 0.09],
  [-0.07, 0.11, -0.08, 0.09],
] as const;

const HALF_PI = Math.PI / 2;

export function Shelf() {
  const frame = mat(COLORS.paper, { roughness: 0.75 });
  const back = mat(COLORS.fieldTint, { roughness: 0.9 });
  const leaf = mat(COLORS.leaf, { flatShading: true });
  const pot = mat(COLORS.paperAlt, { roughness: 0.6 });
  const ink = mat(COLORS.ink, { roughness: 0.6 });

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

      {/* cube 1: books, and the puzzle cube on the lying stack */}
      <Books />
      <group
        position={[
          BOOK_STACK.x + 0.025,
          BOOK_STACK.top + PUZZLE_CUBE_SIZE / 2,
          BOOK_STACK.z - 0.07,
        ]}
        rotation={[0, 0.55, 0]}
      >
        <PuzzleCube />
      </group>

      {/* cube 2: a framed degree, a globe, the lanyard hanging off the board above */}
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
        geometry={sphereGeometry(0.21, 28, 20)}
        material={mat(COLORS.fieldTint, { roughness: 0.5 })}
        position={[0, 2.17 + 0.29, 0.52]}
        castShadow
      />
      <mesh
        geometry={torusGeometry(0.235, 0.01, 6, 36, Math.PI)}
        material={metal()}
        position={[0, 2.17 + 0.29, 0.52]}
        rotation={[0, 0, -0.4]}
      />
      <Cylinder top={0.04} bottom={0.1} height={0.08} at={[0, 2.17, 0.52]} material={ink} />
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

      {/* cube 3: the camera, lens to the room, and a small plant */}
      <group position={[0.04, 3.22, -0.45]} rotation={[0, -0.4, 0]}>
        <RangefinderCamera />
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

      {/* top: the brick-built F1 car, nose towards the room's front, and the Death Star */}
      <group position={[0.02, 4.22, 0.42]} rotation={[0, -HALF_PI, 0]} scale={0.78}>
        <SoftShadow at={[0, 0, 0]} size={[1.35, 0.6]} opacity={0.22} />
        <BrickCar />
      </group>
      <group position={[0, 4.22, -0.52]}>
        <SoftShadow at={[0, 0, 0]} size={[0.36, 0.36]} opacity={0.22} />
        <BrickDeathStar />
      </group>
    </group>
  );
}
