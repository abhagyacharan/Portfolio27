'use client';

import { LatheGeometry, Vector2 } from 'three';
import { coneGeometry, sharedGeometry, torusGeometry } from '../geometries';
import { COLORS, mat } from '../materials';
import { Cylinder, RoundedBox, SoftShadow } from '../primitives';
import { ROOM_HALF } from '../registry';

/**
 * Decor on the floor: a rug, a snake plant in the back-right corner and a pouf near the wall
 * map. Not clickable: world coordinates. Kept clear of the desk (x -1.2..2.2, z -4.2..-1.2), the
 * shelf and record areas and the room's open front (the view out to the road).
 */

const PLANT = { x: ROOM_HALF - 0.75, z: -ROOM_HALF + 0.75 };
/** The pouf, on the floor between the record cabinet and the desk. */
const POUF = { x: -2.1, z: -2.0 };

/** Snake-plant blades: x and z offset in the pot, height, lean (x, z radians), turn (fixed). */
const BLADES = [
  [0, 0, 1.45, 0.02, -0.04, 0.2],
  [0.1, 0.06, 1.15, 0.18, 0.12, 1.1],
  [-0.1, 0.04, 1.25, -0.16, 0.08, 2.0],
  [0.04, -0.1, 1.05, 0.06, -0.22, 0.6],
  [-0.06, -0.08, 0.95, -0.12, -0.2, 2.6],
  [0.12, -0.04, 0.85, 0.26, -0.06, 1.6],
  [-0.12, 0.1, 0.8, -0.22, 0.24, 0.3],
] as const;

/** A sword-shaped blade: a four-sided cone, flattened (scaled in z where it is used). */
const bladeGeometry = (height: number) => coneGeometry(0.09, height, 4);

/** The pouf: a soft drum with rounded shoulders, a lathe. */
const poufGeometry = () =>
  sharedGeometry('props:pouf', () => {
    const profile: [number, number][] = [
      [0, 0],
      [0.6, 0],
      [0.68, 0.03],
      [0.72, 0.12],
      [0.73, 0.28],
      [0.71, 0.4],
      [0.64, 0.47],
      [0.5, 0.5],
      [0, 0.49],
    ];
    return new LatheGeometry(
      profile.map(([r, h]) => new Vector2(r, h)),
      40,
    );
  });

export function Props() {
  const border = mat(COLORS.field, { roughness: 1 });
  const rug = mat(COLORS.fieldMist, { roughness: 1 });
  const pot = mat(COLORS.paper, { roughness: 0.6 });
  const rim = mat(COLORS.ink, { roughness: 0.6 });
  const leaf = mat(COLORS.leaf, { flatShading: true, roughness: 0.8 });
  const leafDeep = mat(COLORS.leafDeep, { flatShading: true, roughness: 0.8 });
  const soil = mat(COLORS.inkSoft, { roughness: 1 });

  return (
    <group>
      {/* rug: a pale field with a blue hairline border, square to the floor grid */}
      <RoundedBox
        size={[3.6, 0.016, 2.8]}
        at={[0.3, 0, 0.7]}
        radius={0.006}
        material={border}
        castShadow={false}
      />
      <RoundedBox
        size={[3.48, 0.018, 2.68]}
        at={[0.3, 0, 0.7]}
        radius={0.006}
        material={rug}
        castShadow={false}
      />

      {/* plant: a paper pot with an ink rim */}
      <SoftShadow at={[PLANT.x, 0, PLANT.z]} size={[1.0, 1.0]} opacity={0.2} />
      <Cylinder top={0.3} bottom={0.24} height={0.58} at={[PLANT.x, 0, PLANT.z]} material={pot} />
      <Cylinder
        top={0.31}
        bottom={0.31}
        height={0.04}
        at={[PLANT.x, 0.58, PLANT.z]}
        material={rim}
        castShadow={false}
      />
      <Cylinder
        top={0.27}
        bottom={0.27}
        height={0.02}
        at={[PLANT.x, 0.54, PLANT.z]}
        material={soil}
        castShadow={false}
      />
      {BLADES.map(([dx, dz, h, lx, lz, turn], i) => (
        <group key={i} position={[PLANT.x + dx, 0.55, PLANT.z + dz]} rotation={[lz, turn, -lx]}>
          <mesh
            geometry={bladeGeometry(h)}
            material={i % 2 ? leaf : leafDeep}
            position={[0, h / 2, 0]}
            scale={[1, 1, 0.28]}
            castShadow
          />
        </group>
      ))}

      {/* a pouf on the floor beside the wall map, with piping round its top */}
      <SoftShadow at={[POUF.x, 0, POUF.z]} size={[1.8, 1.8]} opacity={0.22} />
      <mesh
        geometry={poufGeometry()}
        material={mat(COLORS.fieldMuted, { roughness: 0.95 })}
        position={[POUF.x, 0, POUF.z]}
        castShadow
        receiveShadow
      />
      <mesh
        geometry={torusGeometry(0.62, 0.018, 6, 48)}
        material={rim}
        position={[POUF.x, 0.462, POUF.z]}
        rotation={[Math.PI / 2, 0, 0]}
      />
    </group>
  );
}
