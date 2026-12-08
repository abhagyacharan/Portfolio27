'use client';

import { sphereGeometry } from '../geometries';
import { COLORS, mat } from '../materials';
import { Box, RoundedBox } from '../primitives';

/**
 * The corkboard (opens Now): a pale board in a slim ink frame with notes and pins. Clickable:
 * Room.tsx wraps it in <Interactive id="corkboard">, so coordinates are local to the origin on
 * the back wall's surface (registry `corkboard`); +z points into the room.
 */

/** Note colour, x, top y, tilt in radians, lines of "writing" on it (fixed). */
const NOTES = [
  [COLORS.paper, -0.55, 3.45, 0.06, 3],
  [COLORS.fieldTint, 0.05, 3.5, -0.08, 2],
  [COLORS.paper, 0.6, 3.38, 0.1, 3],
  [COLORS.field, -0.4, 2.85, -0.05, 0],
  [COLORS.paper, 0.35, 2.82, 0.08, 2],
] as const;

export function Corkboard() {
  const pin = mat(COLORS.ink, { roughness: 0.4 });
  const writing = mat(COLORS.lineStrong, { roughness: 0.9 });
  return (
    <group>
      <RoundedBox
        size={[1.9, 1.35, 0.05]}
        at={[0, 2.55, 0.025]}
        radius={0.012}
        material={mat(COLORS.ink, { roughness: 0.6 })}
        castShadow={false}
      />
      <Box
        size={[1.8, 1.25, 0.02]}
        at={[0, 2.6, 0.06]}
        material={mat(COLORS.paperSunk, { roughness: 1 })}
        castShadow={false}
      />
      {NOTES.map(([c, x, y, tilt, lines], i) => (
        <group key={i} position={[x, y - 0.18, 0.075]} rotation={[0, 0, tilt]}>
          <Box size={[0.36, 0.36, 0.012]} material={mat(c, { roughness: 0.9 })} />
          {Array.from({ length: lines }, (_, l) => (
            <Box
              key={l}
              size={[l === lines - 1 ? 0.14 : 0.24, 0.018, 0.004]}
              at={[l === lines - 1 ? -0.05 : 0, 0.22 - l * 0.06, 0.008]}
              material={writing}
              castShadow={false}
            />
          ))}
          <mesh geometry={sphereGeometry(0.03, 12, 10)} material={pin} position={[0, 0.31, 0.03]} />
        </group>
      ))}
    </group>
  );
}
