'use client';

import { COLORS, mat } from '../materials';
import { Box } from '../primitives';

/**
 * Placeholder for the Moves corner: bike, running shoes, wall map (wp3 replaces this file).
 * Clickable: Room.tsx wraps it in <Interactive id="bike">, so coordinates are local to the
 * origin on the back wall's surface (registry `bike`); +z points into the room.
 */
export function MovesCorner() {
  const board = mat(COLORS.paper, { roughness: 0.9 });
  const frame = mat(COLORS.metal);
  const bike = mat(COLORS.teal, { roughness: 0.5 });
  const shoes = mat(COLORS.orange);
  return (
    <group>
      <Box size={[2.6, 1.6, 0.04]} at={[0, 2.6, 0.03]} material={frame} castShadow={false} />
      <Box size={[2.45, 1.45, 0.02]} at={[0, 2.675, 0.06]} material={board} castShadow={false} />
      <Box size={[1.8, 1.0, 0.12]} at={[-0.2, 0, 0.4]} material={bike} />
      <Box size={[0.3, 0.14, 0.14]} at={[1.05, 0, 0.55]} material={shoes} />
      <Box size={[0.3, 0.14, 0.14]} at={[1.1, 0, 0.78]} material={shoes} />
    </group>
  );
}
