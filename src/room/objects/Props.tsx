'use client';

import { sphereGeometry } from '../geometries';
import { COLORS, mat } from '../materials';
import { Cylinder } from '../primitives';

/**
 * Placeholder decor: rug, plant, beanbag (wp2 replaces this file with the rug, plant, beanbag,
 * hoodie, water bottle and cables). Not clickable: world coordinates.
 */
export function Props() {
  return (
    <group>
      <Cylinder
        top={2.5}
        bottom={2.5}
        height={0.02}
        segments={48}
        at={[0.8, 0, 0.4]}
        material={mat(COLORS.rug, { roughness: 1 })}
        castShadow={false}
      />
      <Cylinder
        top={2.1}
        bottom={2.1}
        height={0.022}
        segments={48}
        at={[0.8, 0, 0.4]}
        material={mat(COLORS.rugInner, { roughness: 1 })}
        castShadow={false}
      />
      <Cylinder
        top={0.3}
        bottom={0.24}
        height={0.55}
        at={[4.25, 0, -4.25]}
        material={mat(COLORS.pot)}
      />
      <mesh
        geometry={sphereGeometry(0.8, 24, 18)}
        material={mat(COLORS.beanbag, { roughness: 1 })}
        position={[3.0, 0.45, 1.9]}
        scale={[1, 0.62, 1]}
        castShadow
        receiveShadow
      />
    </group>
  );
}
