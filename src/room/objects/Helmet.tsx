'use client';

import { SphereGeometry } from 'three';
import { sharedGeometry, sphereGeometry } from '../geometries';
import { COLORS, mat } from '../materials';
import { Box, Cylinder } from '../primitives';
import { DECOR } from '../registry';

/*
 * The motorcycle helmet on its wall holder. Decor, not clickable: WORLD coordinates, built around
 * DECOR.helmet (the centre of the holder, on the back wall's surface, right of the neon sign).
 * Inside the helmet group, +z is the direction the visor faces.
 */

const SHELL_RADIUS = 0.23;

/** The smoked visor: a band of a sphere a touch bigger than the shell, across the front. */
const visorGeometry = () =>
  sharedGeometry(
    'helmet:visor',
    () =>
      new SphereGeometry(
        SHELL_RADIUS * 1.04,
        14,
        5,
        Math.PI / 2 - 1.1,
        2.2,
        Math.PI * 0.31,
        Math.PI * 0.24,
      ),
  );

/** A thin strip over the crown, from the visor's top edge to halfway down the back. */
const stripeGeometry = () =>
  sharedGeometry(
    'helmet:stripe',
    () => new SphereGeometry(SHELL_RADIUS * 1.01, 3, 8, Math.PI / 2 - 0.1, 0.2, 0, Math.PI * 0.31),
  );

/** White full-face helmet with a smoked black visor, sitting on a small wall bracket. */
export function Helmet() {
  const [x, y, z] = DECOR.helmet;
  const white = mat(COLORS.paper, { roughness: 0.35 });
  const visor = mat(COLORS.black, { roughness: 0.15, metalness: 0.3 });
  const trim = mat(COLORS.black, { roughness: 0.7 });
  const accent = mat(COLORS.red, { roughness: 0.4 });
  const bracket = mat(COLORS.metal, { roughness: 0.45, metalness: 0.5 });

  return (
    <group position={[x, y, z]}>
      {/* holder: wall plate, arm out of the wall, rounded knob the helmet sits on */}
      <Box size={[0.14, 0.28, 0.03]} at={[0, -0.24, 0.015]} material={bracket} castShadow={false} />
      <Box size={[0.06, 0.05, 0.24]} at={[0, -0.03, 0.14]} material={bracket} />
      <mesh geometry={sphereGeometry(0.06, 10, 8)} material={bracket} position={[0, 0.03, 0.25]} />

      {/* helmet, visor towards the room (a three-quarter view from the camera) */}
      <group position={[0, 0.2, 0.3]} rotation={[0.08, 0, 0]} scale={1.15}>
        <group scale={[0.95, 0.95, 1.1]}>
          <mesh geometry={sphereGeometry(SHELL_RADIUS, 16, 12)} material={white} castShadow />
          <mesh geometry={visorGeometry()} material={visor} />
          {/* stripe over the top, front and back halves */}
          <mesh geometry={stripeGeometry()} material={accent} />
          <mesh geometry={stripeGeometry()} material={accent} rotation={[0, Math.PI, 0]} />
        </group>
        {/* chin bar with a vent */}
        <mesh
          geometry={sphereGeometry(0.15, 12, 8)}
          material={white}
          position={[0, -0.12, 0.1]}
          scale={[1.35, 0.75, 1.1]}
          castShadow
        />
        <Box size={[0.1, 0.03, 0.02]} at={[0, -0.14, 0.27]} material={trim} castShadow={false} />
        {/* neck opening rim */}
        <Cylinder
          top={0.17}
          bottom={0.16}
          height={0.04}
          segments={16}
          at={[0, -0.22, -0.02]}
          material={trim}
          castShadow={false}
        />
        {/* small rear spoiler, sunk into the shell */}
        <Box
          size={[0.14, 0.03, 0.07]}
          at={[0, 0.11, -0.2]}
          rotation={[0.6, 0, 0]}
          material={white}
          castShadow={false}
        />
      </group>
    </group>
  );
}
