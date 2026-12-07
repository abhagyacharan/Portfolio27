'use client';

import { sphereGeometry } from '../geometries';
import { COLORS, mat } from '../materials';
import { Box } from '../primitives';

/**
 * The corkboard: frame, cork and sticky notes. Clickable: Room.tsx wraps it in
 * <Interactive id="corkboard">, so coordinates are local to the origin on the back wall's
 * surface (registry `corkboard`); +z points into the room.
 */

/** Note colour, x, top y, tilt in radians (fixed; the prototype randomised it). */
const NOTES = [
  [COLORS.yellow, -0.55, 3.45, 0.08],
  [COLORS.teal, 0.05, 3.5, -0.1],
  [COLORS.pink, 0.6, 3.38, 0.12],
  [COLORS.periwinkle, -0.4, 2.85, -0.06],
  [COLORS.yellow, 0.35, 2.82, 0.1],
] as const;

export function Corkboard() {
  const pin = mat(COLORS.red, { roughness: 0.4 });
  return (
    <group>
      <Box size={[1.9, 1.35, 0.06]} at={[0, 2.55, 0.03]} material={mat(COLORS.corkFrame)} />
      <Box
        size={[1.76, 1.21, 0.02]}
        at={[0, 2.62, 0.07]}
        material={mat(COLORS.cork, { roughness: 1 })}
      />
      {NOTES.map(([c, x, y, tilt], i) => (
        <group key={i}>
          <Box
            size={[0.36, 0.36, 0.012]}
            at={[x, y - 0.18, 0.085]}
            material={mat(c, { roughness: 0.9 })}
            rotation={[0, 0, tilt]}
          />
          <mesh
            geometry={sphereGeometry(0.035, 12, 12)}
            material={pin}
            position={[x, y + 0.12, 0.11]}
          />
        </group>
      ))}
    </group>
  );
}
