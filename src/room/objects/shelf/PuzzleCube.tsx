'use client';

import { ExtrudeGeometry, Shape } from 'three';
import {
  mergedGeometry,
  roundedBoxGeometry,
  sharedGeometry,
  type MergePart,
} from '../../geometries';
import { COLORS, mat } from '../../materials';

/**
 * A 3×3 twisty puzzle cube (no marks): a black core with nine rounded stickers on each face in
 * the six classic colours, a little scrambled, its top layer caught mid-turn. Local origin at
 * the cube's centre. One merged mesh per sticker colour plus the core: seven draw calls.
 */

/** Edge of the cube, the cubie pitch, and the stickers' size, corner radius and thickness. */
export const PUZZLE_CUBE_SIZE = 0.2;
const S = PUZZLE_CUBE_SIZE;
const PITCH = S / 3;
const STICKER = { size: 0.053, radius: 0.009, depth: 0.003 } as const;
/** How far the top layer is turned (radians). */
const TWIST = 0.3;

type Vec = [number, number, number];
type Sticker = { p: Vec; n: Vec; colour: StickerColour };
type StickerColour = 'white' | 'yellow' | 'red' | 'orange' | 'blue' | 'green';

const COLOUR: Record<StickerColour, string> = {
  white: COLORS.paper,
  yellow: COLORS.cubeYellow,
  red: COLORS.cubeRed,
  orange: COLORS.cubeOrange,
  blue: COLORS.field,
  green: COLORS.cubeGreen,
};
const STICKER_COLOURS = Object.keys(COLOUR) as StickerColour[];

/** Solved: white up, yellow down, red +x, orange -x, green +z, blue -z. */
const FACES: readonly [Vec, StickerColour][] = [
  [[0, 1, 0], 'white'],
  [[0, -1, 0], 'yellow'],
  [[1, 0, 0], 'red'],
  [[-1, 0, 0], 'orange'],
  [[0, 0, 1], 'green'],
  [[0, 0, -1], 'blue'],
];

/** A quarter turn of an integer vector about axis 0 (x), 1 (y) or 2 (z). */
function quarter([x, y, z]: Vec, axis: number): Vec {
  if (axis === 0) return [x, -z, y];
  if (axis === 1) return [z, y, -x];
  return [-y, x, z];
}

/** Turns one outer layer (`layer` -1 or 1 on `axis`) by `quarters` quarter turns. */
function turn(stickers: Sticker[], axis: number, layer: number, quarters: number): Sticker[] {
  return stickers.map((s) => {
    if (s.p[axis] !== layer) return s;
    let { p, n } = s;
    for (let i = 0; i < quarters; i++) {
      p = quarter(p, axis);
      n = quarter(n, axis);
    }
    return { ...s, p, n };
  });
}

/** The stickers after a short scramble (right, front, back, right again). */
const stickers = (() => {
  let list: Sticker[] = [];
  for (const [n, colour] of FACES) {
    const axis = n.findIndex((v) => v !== 0);
    for (let a = -1; a <= 1; a++) {
      for (let b = -1; b <= 1; b++) {
        const p: Vec = [0, 0, 0];
        p[axis] = n[axis];
        p[(axis + 1) % 3] = a;
        p[(axis + 2) % 3] = b;
        list.push({ p, n, colour });
      }
    }
  }
  list = turn(list, 0, 1, 1);
  list = turn(list, 2, 1, 3);
  list = turn(list, 2, -1, 1);
  list = turn(list, 0, 1, 2);
  return list;
})();

/** A rounded square sticker, centred, its face towards +z. */
const stickerGeometry = () =>
  sharedGeometry('cube:sticker', () => {
    const h = STICKER.size / 2;
    const r = STICKER.radius;
    const shape = new Shape();
    shape.moveTo(-h + r, -h);
    shape.lineTo(h - r, -h);
    shape.quadraticCurveTo(h, -h, h, -h + r);
    shape.lineTo(h, h - r);
    shape.quadraticCurveTo(h, h, h - r, h);
    shape.lineTo(-h + r, h);
    shape.quadraticCurveTo(-h, h, -h, h - r);
    shape.lineTo(-h, -h + r);
    shape.quadraticCurveTo(-h, -h, -h + r, -h);
    const sticker = new ExtrudeGeometry(shape, {
      depth: STICKER.depth,
      bevelEnabled: false,
      curveSegments: 3,
    });
    sticker.translate(0, 0, -STICKER.depth / 2);
    return sticker;
  });

/** Rotation that turns a sticker's +z onto the face normal `n`, plus `yaw` about y. */
function stickerRotation([x, y, z]: Vec, yaw: number): readonly [number, number, number] {
  if (y === 1) return [-Math.PI / 2, 0, yaw];
  if (y === -1) return [Math.PI / 2, 0, -yaw];
  const base = x === 1 ? Math.PI / 2 : x === -1 ? -Math.PI / 2 : z === 1 ? 0 : Math.PI;
  return [0, base + yaw, 0];
}

/** All stickers of one colour; the top layer's turned by TWIST about y. */
const stickersGeometry = (colour: StickerColour) =>
  mergedGeometry(`cube:${colour}`, () =>
    stickers
      .filter((s) => s.colour === colour)
      .map(({ p, n }): MergePart => {
        const local: Vec = [p[0] * PITCH, p[1] * PITCH, p[2] * PITCH];
        const axis = n.findIndex((v) => v !== 0);
        local[axis] = n[axis] * (S / 2 + 0.0008);
        const yaw = p[1] === 1 ? TWIST : 0;
        const c = Math.cos(yaw);
        const s = Math.sin(yaw);
        return {
          geometry: stickerGeometry(),
          position: [local[0] * c + local[2] * s, local[1], -local[0] * s + local[2] * c],
          rotation: stickerRotation(n, yaw),
        };
      }),
  );

/** The black core: the bottom two layers as one block, the turned top layer as another. */
const coreGeometry = () =>
  mergedGeometry('cube:core', () => [
    {
      geometry: roundedBoxGeometry(S, 2 * PITCH - 0.002, S, 0.012, 2),
      position: [0, -S / 2 + PITCH - 0.001, 0],
    },
    {
      geometry: roundedBoxGeometry(S, PITCH - 0.002, S, 0.012, 2),
      position: [0, S / 2 - PITCH / 2 + 0.001, 0],
      rotation: [0, TWIST, 0],
    },
  ]);

export function PuzzleCube() {
  return (
    <group>
      <mesh
        geometry={coreGeometry()}
        material={mat(COLORS.ink, { roughness: 0.5 })}
        castShadow
        receiveShadow
      />
      {STICKER_COLOURS.map((colour) => (
        <mesh
          key={colour}
          geometry={stickersGeometry(colour)}
          material={mat(COLOUR[colour], { roughness: 0.32 })}
        />
      ))}
    </group>
  );
}
