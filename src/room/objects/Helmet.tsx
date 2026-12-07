'use client';

import { sphereGeometry } from '../geometries';
import { COLORS, mat } from '../materials';
import { Box } from '../primitives';
import { DECOR } from '../registry';

/**
 * Placeholder for the helmet on its wall holder (wp3 replaces this file). Decor, not clickable:
 * world coordinates, centred on DECOR.helmet (on the back wall, above the desk).
 */
export function Helmet() {
  const [x, y, z] = DECOR.helmet;
  return (
    <group position={[x, y, z]}>
      <Box size={[0.1, 0.1, 0.22]} at={[0, -0.05, 0.11]} material={mat(COLORS.metal)} />
      <mesh
        geometry={sphereGeometry(0.22, 16, 12)}
        material={mat(COLORS.paper, { roughness: 0.4 })}
        position={[0, 0.17, 0.3]}
        castShadow
      />
    </group>
  );
}
