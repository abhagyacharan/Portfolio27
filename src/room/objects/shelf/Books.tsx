'use client';

import { Euler, Vector3 } from 'three';
import { boxGeometry, mergedGeometry, type MergePart } from '../../geometries';
import { COLORS, mat } from '../../materials';

/**
 * The books in the shelf's second cube: a short stack lying flat (the puzzle cube sits on it),
 * a row standing with their spines to the front, and two leaning on the end of the row. Each book
 * is two cover boards, a spine and a paper page block (visible from above), some with thin bands
 * on the spine. Positions are local to the shelf (cube 1's floor is y 1.12; the books run along
 * z). One merged mesh per colour: covers, pages and bands are a handful of draw calls in all.
 */

/** Book: colour, thickness (z standing), height (y standing), depth (x), spine band colour. */
type Book = readonly [string, number, number, number, string | null];

/** Cube 1's floor, the front line the spines keep to, and where the row starts. */
const FLOOR = 1.12;
const FRONT = 0.33;
const BOARD = 0.008;

/** Lying flat, bottom to top (thickness is the height in the stack, height runs along z). */
const STACK: readonly Book[] = [
  [COLORS.ink, 0.07, 0.56, 0.4, COLORS.lineStrong],
  [COLORS.paperAlt, 0.05, 0.52, 0.37, COLORS.field],
  [COLORS.fieldTint, 0.06, 0.48, 0.35, null],
];
const STACK_Z = -0.66;
/** Small turns so the stack isn't a perfect block (radians, about y). */
const STACK_YAW = [0.02, -0.05, 0.04] as const;

const ROW: readonly Book[] = [
  [COLORS.fieldDeep, 0.11, 0.78, 0.5, COLORS.paper],
  [COLORS.paper, 0.07, 0.7, 0.46, COLORS.ink],
  [COLORS.ink, 0.12, 0.82, 0.5, COLORS.paper],
  [COLORS.fieldTint, 0.08, 0.66, 0.44, null],
  [COLORS.field, 0.1, 0.74, 0.48, COLORS.paper],
  [COLORS.signalMuted, 0.065, 0.63, 0.42, COLORS.paper],
  [COLORS.inkSoft, 0.13, 0.76, 0.5, COLORS.lineStrong],
];
const ROW_Z = -0.32;
const ROW_GAP = 0.006;
/** Small offsets of each spine from the front line, so the row isn't ruled straight. */
const ROW_JITTER = [0, -0.015, 0.004, -0.025, 0.006, -0.01, 0] as const;

/** Leaning on the end of the row, in order (each on the one before). */
const LEANING: readonly Book[] = [
  [COLORS.paperSunk, 0.085, 0.68, 0.46, COLORS.fieldDeep],
  [COLORS.fieldMuted, 0.07, 0.62, 0.42, null],
];
const LEAN = 0.32;

type Placed = {
  book: Book;
  position: readonly [number, number, number];
  rotation: readonly [number, number, number];
};

/** Where every book goes (worked out once). */
const PLACED: readonly Placed[] = (() => {
  const placed: Placed[] = [];
  let y = FLOOR;
  STACK.forEach((book, i) => {
    const [, t, , d] = book;
    placed.push({
      book,
      position: [FRONT - d / 2 - 0.02, y + t / 2, STACK_Z],
      // Lying flat, spine still to the front: the book's height runs along z.
      rotation: [Math.PI / 2, 0, STACK_YAW[i] ?? 0],
    });
    y += t;
  });
  let z = ROW_Z;
  ROW.forEach((book, i) => {
    const [, t, h, d] = book;
    placed.push({
      book,
      position: [FRONT - d / 2 + (ROW_JITTER[i] ?? 0), FLOOR + h / 2, z + t / 2],
      rotation: [0, 0, 0],
    });
    z += t + ROW_GAP;
  });
  // Leaning towards -z: each rests its lower corner on the floor and its side on the book
  // before (the first on the last standing book's face at z).
  const sin = Math.sin(LEAN);
  const cos = Math.cos(LEAN);
  let face = z - ROW_GAP;
  LEANING.forEach((book, i) => {
    const [, t, h, d] = book;
    // Lower (-z) corner on the floor: for the first book where its top corner meets the
    // standing face; for the next, where the previous book's +z face meets the floor.
    const cornerZ = i === 0 ? face + h * sin : face;
    placed.push({
      book,
      position: [
        FRONT - d / 2 - 0.01,
        FLOOR + (h / 2) * cos + (t / 2) * sin,
        cornerZ - ((h / 2) * sin - (t / 2) * cos),
      ],
      rotation: [-LEAN, 0, 0],
    });
    // This book's +z face, extended down to the floor.
    face = cornerZ + t / cos;
  });
  return placed;
})();

const round = (v: number) => Math.round(v * 10000) / 10000;
const scratchEuler = new Euler();
const scratchOffset = new Vector3();

/** A part at `offset` in a book's own frame (x depth, y height, z thickness), placed. */
function part(
  { position, rotation }: Placed,
  size: readonly [number, number, number],
  offset: readonly [number, number, number],
): MergePart {
  scratchEuler.set(rotation[0], rotation[1], rotation[2]);
  scratchOffset.set(offset[0], offset[1], offset[2]).applyEuler(scratchEuler);
  return {
    geometry: boxGeometry(round(size[0]), round(size[1]), round(size[2])),
    position: [
      position[0] + scratchOffset.x,
      position[1] + scratchOffset.y,
      position[2] + scratchOffset.z,
    ],
    rotation,
  };
}

/** Covers and spines of every book in this colour. */
const coversGeometry = (colour: string) =>
  mergedGeometry(`books:covers:${colour}`, () =>
    PLACED.filter((p) => p.book[0] === colour).flatMap((p) => {
      const [, t, h, d] = p.book;
      return [
        part(p, [d, h, BOARD], [0, 0, t / 2 - BOARD / 2]),
        part(p, [d, h, BOARD], [0, 0, -t / 2 + BOARD / 2]),
        part(p, [BOARD, h, t], [d / 2 - BOARD / 2, 0, 0]),
      ];
    }),
  );

/** The page blocks, a little inside the covers. */
const pagesGeometry = () =>
  mergedGeometry('books:pages', () =>
    PLACED.map((p) => {
      const [, t, h, d] = p.book;
      const length = d - BOARD - 0.004;
      return part(p, [length, h - 0.018, t - 2 * BOARD], [-d / 2 + 0.004 + length / 2, 0, 0]);
    }),
  );

/** Thin bands across the spines (two near the head, one near the foot), by band colour. */
const bandsGeometry = (colour: string) =>
  mergedGeometry(`books:bands:${colour}`, () =>
    PLACED.filter((p) => p.book[4] === colour).flatMap((p) => {
      const [, t, h, d] = p.book;
      const x = d / 2 + 0.001;
      return [h / 2 - 0.06, h / 2 - 0.085, -h / 2 + 0.06].map((y) =>
        part(p, [0.004, 0.012, t - 0.016], [x, y, 0]),
      );
    }),
  );

const COVER_COLOURS = [...new Set(PLACED.map((p) => p.book[0]))];
const BAND_COLOURS = [
  ...new Set(PLACED.map((p) => p.book[4]).filter((c): c is string => c !== null)),
];

/** The top book of the lying stack: the middle of its cover, for what sits on it. */
export const BOOK_STACK = {
  x: FRONT - (STACK[STACK.length - 1]?.[3] ?? 0) / 2 - 0.02,
  top: FLOOR + STACK.reduce((sum, [, t]) => sum + t, 0),
  z: STACK_Z,
} as const;

export function Books() {
  return (
    <group>
      {COVER_COLOURS.map((colour) => (
        <mesh
          key={colour}
          geometry={coversGeometry(colour)}
          material={mat(colour, { roughness: 0.7 })}
          castShadow
          receiveShadow
        />
      ))}
      <mesh
        geometry={pagesGeometry()}
        material={mat(COLORS.paperAlt, { roughness: 0.9 })}
        receiveShadow
      />
      {BAND_COLOURS.map((colour) => (
        <mesh
          key={colour}
          geometry={bandsGeometry(colour)}
          material={mat(colour, { roughness: 0.6 })}
        />
      ))}
    </group>
  );
}
