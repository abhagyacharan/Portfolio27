'use client';

import { icosahedronGeometry, mergedGeometry, boxGeometry } from '../geometries';
import { COLORS, mat } from '../materials';
import { Box, RoundedBox } from '../primitives';
import { ROAD } from '../registry';

/*
 * The one-lane road beside the room, outside its open front (ROAD in registry.ts). Decor, not
 * clickable: WORLD coordinates. Its own plinth, a little lower than the room's floor: a verge by
 * the room, a kerb, the asphalt (the lane runs along x) with a dashed centre line, a kerb and a
 * verge on the far side. The motorcycle (Motorcycle.tsx) stands on it.
 */

const { plinth, lane, surface } = ROAD;
const LENGTH = plinth.x1 - plinth.x0;
const MID_X = (plinth.x0 + plinth.x1) / 2;
const DEPTH = plinth.z1 - plinth.z0;
const KERB = 0.12;
/** The dashes of the centre line: length, gap. */
const DASH = 0.42;
const GAP = 0.36;

/** Every dash of the centre line as one mesh. */
const dashGeometry = () =>
  mergedGeometry('road:dashes', () => {
    const parts = [];
    const z = (lane.z0 + lane.z1) / 2;
    for (let x = plinth.x0 + GAP; x + DASH <= plinth.x1 - GAP / 2; x += DASH + GAP) {
      parts.push({
        geometry: boxGeometry(DASH, 0.008, 0.07),
        position: [x + DASH / 2, surface + 0.004, z] as const,
      });
    }
    return parts;
  });

/** Low, rounded shrubs on the verges: x, z, radius. */
const SHRUBS = [
  [plinth.x0 + 0.5, plinth.z0 + 0.3, 0.2],
  [plinth.x0 + 0.85, plinth.z0 + 0.24, 0.14],
  [plinth.x0 + 4.0, plinth.z1 - 0.24, 0.17],
  [plinth.x1 - 0.45, plinth.z1 - 0.22, 0.15],
] as const;

export function Road() {
  const base = mat(COLORS.field, { roughness: 0.8 });
  const verge = mat(COLORS.paperSunk, { roughness: 0.95 });
  const kerb = mat(COLORS.paper, { roughness: 0.75 });
  const asphalt = mat(COLORS.inkSoft, { roughness: 0.92 });
  const paint = mat(COLORS.paper, { roughness: 0.6 });
  const leaf = mat(COLORS.leaf, { flatShading: true, roughness: 0.9 });

  const top = plinth.top;
  const laneDepth = lane.z1 - lane.z0;
  const laneMid = (lane.z0 + lane.z1) / 2;
  return (
    <group>
      {/* the plinth, the same blue as the room's */}
      <Box
        size={[LENGTH, top - plinth.bottom, DEPTH]}
        at={[MID_X, plinth.bottom, (plinth.z0 + plinth.z1) / 2]}
        material={base}
        castShadow={false}
      />
      {/* verges */}
      <Box
        size={[LENGTH, 0.05, lane.z0 - KERB - plinth.z0]}
        at={[MID_X, top, (plinth.z0 + lane.z0 - KERB) / 2]}
        material={verge}
        castShadow={false}
      />
      <Box
        size={[LENGTH, 0.05, plinth.z1 - lane.z1 - KERB]}
        at={[MID_X, top, (lane.z1 + KERB + plinth.z1) / 2]}
        material={verge}
        castShadow={false}
      />
      {/* kerbs */}
      <RoundedBox
        size={[LENGTH, 0.1, KERB]}
        at={[MID_X, top, lane.z0 - KERB / 2]}
        radius={0.02}
        material={kerb}
        castShadow={false}
      />
      <RoundedBox
        size={[LENGTH, 0.1, KERB]}
        at={[MID_X, top, lane.z1 + KERB / 2]}
        radius={0.02}
        material={kerb}
        castShadow={false}
      />
      {/* asphalt, its edge lines and the dashed centre line */}
      <Box
        size={[LENGTH, surface - top, laneDepth]}
        at={[MID_X, top, laneMid]}
        material={asphalt}
        castShadow={false}
      />
      <Box
        size={[LENGTH, 0.008, 0.04]}
        at={[MID_X, surface, lane.z0 + 0.1]}
        material={paint}
        castShadow={false}
      />
      <Box
        size={[LENGTH, 0.008, 0.04]}
        at={[MID_X, surface, lane.z1 - 0.1]}
        material={paint}
        castShadow={false}
      />
      <mesh geometry={dashGeometry()} material={paint} receiveShadow />
      {SHRUBS.map(([x, z, r]) => (
        <mesh
          key={`${x}:${z}`}
          geometry={icosahedronGeometry(r, 1)}
          material={leaf}
          position={[x, top + 0.05 + r * 0.55, z]}
          scale={[1, 0.8, 1]}
          castShadow
        />
      ))}
    </group>
  );
}
