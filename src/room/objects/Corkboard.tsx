'use client';

import { COLORS, mat } from '../materials';
import { Box } from '../primitives';

/**
 * Placeholder for the corkboard (wp2 replaces this file). Clickable: Room.tsx wraps it in
 * <Interactive id="corkboard">, so coordinates are local to the origin on the back wall's
 * surface (registry `corkboard`); +z points into the room.
 */
export function Corkboard() {
  return (
    <group>
      <Box size={[1.9, 1.35, 0.06]} at={[0, 2.55, 0.03]} material={mat(COLORS.corkFrame)} />
      <Box
        size={[1.76, 1.21, 0.02]}
        at={[0, 2.62, 0.07]}
        material={mat(COLORS.cork, { roughness: 1 })}
      />
    </group>
  );
}
