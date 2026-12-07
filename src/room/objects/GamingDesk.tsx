'use client';

import { COLORS, mat } from '../materials';
import { Box } from '../primitives';

/**
 * Placeholder for the gaming desk (wp3 replaces this file). Clickable: Room.tsx wraps it in
 * <Interactive id="desk">, so coordinates are local to the desk origin (registry `desk`).
 */
export function GamingDesk() {
  const wood = mat(COLORS.wood, { roughness: 0.7 });
  const metal = mat(COLORS.metal, { roughness: 0.45, metalness: 0.5 });
  const chair = mat(COLORS.chair, { roughness: 0.7 });
  return (
    <group>
      <Box size={[3.4, 0.1, 1.5]} at={[0, 1.45, 0]} material={wood} />
      {[-1.6, 1.6].flatMap((x) =>
        [-0.65, 0.65].map((z) => (
          <Box key={`${x}:${z}`} size={[0.08, 1.45, 0.08]} at={[x, 0, z]} material={metal} />
        )),
      )}
      <Box size={[2.0, 1.15, 0.07]} at={[0.2, 1.95, -0.38]} material={metal} />
      <Box size={[0.9, 0.12, 0.85]} at={[0.3, 1.0, 1.35]} material={chair} />
      <Box size={[0.9, 1.0, 0.1]} at={[0.3, 1.12, 1.78]} material={chair} />
      <Box size={[0.1, 1.0, 0.1]} at={[0.3, 0, 1.35]} material={metal} />
    </group>
  );
}
