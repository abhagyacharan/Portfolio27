/** The thinking behind the three small details under What I believe. */

export type Point = readonly [x: number, y: number];

const side = (a: Point, b: Point, p: Point) =>
  (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);

/**
 * Whether the pointer is on its way to a submenu: inside the triangle from where it left its item to the
 * two near corners of the submenu. While it is, the items it crosses are not meant.
 */
export function headingFor(from: Point, top: Point, bottom: Point, pointer: Point): boolean {
  const sides = [side(from, top, pointer), side(top, bottom, pointer), side(bottom, from, pointer)];
  // A pixel of slack: a pointer moves in steps.
  return sides.every((value) => value >= -1);
}

/** The triangle to be put in the middle of a circle: equal sides, its point to the right. */
export const TRIANGLE = { width: 78, height: 90 } as const;

/** How far right of the middle of its box it looks centred: there its corners are equally far from the edge. */
export const LOOKS_RIGHT: Point = [TRIANGLE.width / 6, 0];

const NEAR = 5;

export type Judged = {
  /** `eye`: where it looks right. `ruler`: where its box is in the middle. */
  verdict: 'eye' | 'ruler' | 'off';
  /** How far it is from where it looks right. */
  off: number;
};

/** Where someone put it, with [0, 0] as the middle of the circle and of its box. */
export function judge([x, y]: Point): Judged {
  const off = Math.hypot(x - LOOKS_RIGHT[0], y - LOOKS_RIGHT[1]);
  if (off <= NEAR) return { verdict: 'eye', off };
  return { verdict: Math.hypot(x, y) <= NEAR ? 'ruler' : 'off', off };
}
