'use client';

import { Euler, Matrix4, Vector3 } from 'three';
import { capsuleGeometry, mergedGeometry, roundedBoxGeometry, type MergePart } from '../geometries';
import { COLORS, mat } from '../materials';

/**
 * A pair of short motorcycle riding gloves (no marks): ink leather, a grey hard knuckle
 * protector, a blue panel on the back of the hand and a wrist strap with a blue tab. A glove lies palm down,
 * fingers towards +x, its thumb on +z (a right glove; `left` mirrors it). Its local origin is on
 * the surface under the wrist: the cuff runs back along -x, and the hand can bend down about the
 * wrist (`bend`, radians) to drape over an edge. Three draw calls per glove (one merged mesh per
 * finish, built once per bend); only the leather casts a shadow.
 */

const HALF_PI = Math.PI / 2;
/** The hand's middle, ahead of the wrist. */
const HX = 0.05;

/** Fingers: z across the hand, length, radius (index to little finger from the thumb side). */
const FINGERS = [
  [0.03, 0.07, 0.0118],
  [0.009, 0.078, 0.0122],
  [-0.012, 0.072, 0.0118],
  [-0.032, 0.058, 0.0105],
] as const;

/** A part of the glove; `hand` parts turn with the bend, the rest stay with the cuff. */
type GlovePart = MergePart & { hand: boolean };

const hinge = new Matrix4();
const placed = new Matrix4();
const euler = new Euler();
const offset = new Vector3();

/** The parts with the hand turned down about the wrist by `bend`. */
function bent(parts: readonly GlovePart[], bend: number): MergePart[] {
  hinge.makeRotationZ(-bend);
  return parts.map(({ hand, ...part }) => {
    if (!hand || bend === 0) return part;
    const [rx, ry, rz] = part.rotation ?? [0, 0, 0];
    const [px, py, pz] = part.position ?? [0, 0, 0];
    placed
      .makeRotationFromEuler(euler.set(rx, ry, rz))
      .setPosition(px, py, pz)
      .premultiply(hinge);
    offset.setFromMatrixPosition(placed);
    euler.setFromRotationMatrix(placed);
    return {
      geometry: part.geometry,
      position: [offset.x, offset.y, offset.z],
      rotation: [euler.x, euler.y, euler.z],
    };
  });
}

/** Hand, fingers, thumb, cuff and wrist strap: the leather. */
const leatherGeometry = (bend: number) =>
  mergedGeometry(`glove:leather:${bend}`, () => {
    const parts: GlovePart[] = [
      // the back of the hand, a little domed by its rounding
      {
        geometry: roundedBoxGeometry(0.1, 0.036, 0.094, 0.016, 2),
        position: [HX, 0.019, 0],
        hand: true,
      },
      // the cuff, a touch wider and flatter
      {
        geometry: roundedBoxGeometry(0.075, 0.032, 0.1, 0.014, 2),
        position: [HX - 0.082, 0.017, 0],
        hand: false,
      },
    ];
    for (const [z, length, radius] of FINGERS) {
      parts.push({
        geometry: capsuleGeometry(radius, length - 2 * radius, 3, 10),
        // lying along +x, a slight curl down at the tips
        position: [HX + 0.05 + length / 2 - 0.006, 0.015, z],
        rotation: [0, 0, -HALF_PI - 0.08],
        hand: true,
      });
    }
    // the strap round the wrist, standing proud of the cuff
    parts.push({
      geometry: roundedBoxGeometry(0.026, 0.04, 0.108, 0.009, 2),
      position: [HX - 0.07, 0.02, 0],
      hand: false,
    });
    // thumb, out to the side and forward
    parts.push({
      geometry: capsuleGeometry(0.0125, 0.032, 3, 10),
      position: [HX + 0.018, 0.014, 0.058],
      rotation: [0, -0.75, -HALF_PI],
      hand: true,
    });
    return bent(parts, bend);
  });

/** The hard knuckle protector with its ridges: grey. */
const hardGeometry = (bend: number) =>
  mergedGeometry(`glove:hard:${bend}`, () =>
    bent(
      [
        {
          geometry: roundedBoxGeometry(0.036, 0.016, 0.088, 0.007, 2),
          position: [HX + 0.036, 0.038, -0.001],
          hand: true,
        },
        // three small ridges on the protector
        ...[-0.026, 0, 0.026].map((z): GlovePart => ({
          geometry: roundedBoxGeometry(0.024, 0.008, 0.02, 0.003, 1),
          position: [HX + 0.036, 0.048, z],
          hand: true,
        })),
      ],
      bend,
    ),
  );

/** The blue panel on the back of the hand and the strap's tab. */
const panelGeometry = (bend: number) =>
  mergedGeometry(`glove:panel:${bend}`, () =>
    bent(
      [
        {
          geometry: roundedBoxGeometry(0.042, 0.008, 0.07, 0.003, 1),
          position: [HX - 0.012, 0.036, -0.004],
          hand: true,
        },
        {
          geometry: roundedBoxGeometry(0.02, 0.008, 0.03, 0.003, 1),
          position: [HX - 0.07, 0.039, 0.04],
          hand: false,
        },
      ],
      bend,
    ),
  );

export function Glove({ left = false, bend = 0 }: { left?: boolean; bend?: number }) {
  const leather = mat(COLORS.ink, { roughness: 0.62 });
  const hard = mat(COLORS.muted, { roughness: 0.35 });
  const panel = mat(COLORS.fieldMuted, { roughness: 0.5 });
  return (
    <group scale={[1, 1, left ? -1 : 1]}>
      <mesh geometry={leatherGeometry(bend)} material={leather} castShadow receiveShadow />
      <mesh geometry={hardGeometry(bend)} material={hard} receiveShadow />
      <mesh geometry={panelGeometry(bend)} material={panel} />
    </group>
  );
}
