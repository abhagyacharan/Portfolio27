'use client';

import { COLORS, mat } from '../materials';
import { Box, Cylinder } from '../primitives';

/**
 * Placeholder for the record player, cabinet and speakers (wp2 replaces this file).
 * Clickable: Room.tsx wraps it in <Interactive id="records">, so coordinates are local to the
 * cabinet origin (registry `records`).
 */
export function RecordPlayer() {
  const wood = mat(COLORS.woodDark, { roughness: 0.7 });
  const deck = mat(COLORS.windowFrame, { roughness: 0.6 });
  const vinyl = mat(COLORS.black, { roughness: 0.35 });
  const speaker = mat(COLORS.speaker);
  return (
    <group>
      <Box size={[1.1, 1.06, 2.4]} at={[0, 0, 0]} material={wood} />
      <Box size={[0.85, 0.12, 0.95]} at={[0, 1.06, -0.45]} material={deck} />
      <Cylinder top={0.38} bottom={0.38} height={0.025} at={[-0.02, 1.18, -0.5]} material={vinyl} />
      <Box size={[0.55, 1.25, 0.55]} at={[0, 0, -1.75]} material={speaker} />
      <Box size={[0.55, 1.25, 0.55]} at={[0, 0, 1.75]} material={speaker} />
    </group>
  );
}
