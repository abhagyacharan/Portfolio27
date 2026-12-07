'use client';

import { COLORS, mat } from '../materials';
import { Box } from '../primitives';

/**
 * Placeholder for the shelf (wp2 replaces this file). Clickable: Room.tsx wraps it in
 * <Interactive id="shelf">, so coordinates are local to the shelf origin (registry `shelf`).
 */
export function Shelf() {
  const wood = mat(COLORS.woodLight, { roughness: 0.8 });
  const back = mat(COLORS.plastic);
  return (
    <group>
      <Box size={[0.8, 4.2, 0.08]} at={[0, 0, -1.0]} material={wood} />
      <Box size={[0.8, 4.2, 0.08]} at={[0, 0, 1.0]} material={wood} />
      <Box size={[0.04, 4.2, 2.0]} at={[-0.38, 0, 0]} material={back} />
      {[0, 1.05, 2.1, 3.15, 4.15].map((y) => (
        <Box key={y} size={[0.8, 0.07, 2.0]} at={[0, y, 0]} material={wood} />
      ))}
    </group>
  );
}
