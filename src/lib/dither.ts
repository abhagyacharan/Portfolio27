/**
 * Pure helpers for the dither gutters: an ordered (Bayer) dither of a slowly drifting noise field.
 * Cells are integer grid coordinates (x, y); `t` is time in seconds.
 */

/** 4x4 Bayer matrix, values 0..15. */
const BAYER_4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5] as const;

/** The dither threshold of a cell, in (0, 1): a cell is lit when the field is above it. */
export function bayerThreshold(x: number, y: number): number {
  return (BAYER_4[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
}

/** A deterministic hash of an integer lattice point to [0, 1). */
export function hash2(ix: number, iy: number): number {
  let h = Math.imul(ix | 0, 0x27d4eb2d) ^ Math.imul(iy | 0, 0x165667b1);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function smooth(t: number): number {
  return t * t * (3 - 2 * t);
}

/** Smooth value noise in [0, 1]. */
export function valueNoise(x: number, y: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = smooth(x - ix);
  const fy = smooth(y - iy);
  const a = hash2(ix, iy);
  const b = hash2(ix + 1, iy);
  const c = hash2(ix, iy + 1);
  const d = hash2(ix + 1, iy + 1);
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}

/** Fractal value noise in [0, 1] (octaves of halving weight, doubling frequency). */
export function fbm(x: number, y: number, octaves = 2): number {
  let sum = 0;
  let amp = 0.5;
  let norm = 0;
  let fx = x;
  let fy = y;
  for (let i = 0; i < octaves; i++) {
    sum += amp * valueNoise(fx, fy);
    norm += amp;
    amp *= 0.5;
    fx = fx * 2 + 17.3;
    fy = fy * 2 + 9.1;
  }
  return sum / norm;
}

function smoothstep(edge0: number, edge1: number, value: number): number {
  const t = Math.min(1, Math.max(0, (value - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/** Share of cells lit at the field's calmest crest (the field never exceeds this without the pointer). */
export const PEAK_DENSITY = 0.5;
/** The pointer's reach and added brightness. */
export const POINTER_BOOST = 0.5;

export type DitherPointer = {
  x: number;
  y: number;
  /** In cells. */
  radius: number;
  /** 0 (gone) to 1 (here). */
  strength: number;
};

/**
 * Brightness of a cell in [0, 1] (the chance it is lit once dithered). Two noise layers drift in
 * different directions, so the pattern never repeats or stops; most of the area is empty. The
 * pointer adds a soft round boost.
 */
export function fieldAt(x: number, y: number, t: number, pointer?: DitherPointer | null): number {
  const slow = valueNoise(x * 0.035 + t * 0.045, y * 0.035 - t * 0.03);
  const fine = valueNoise(x * 0.09 - t * 0.07 + 31.7, y * 0.09 + t * 0.05 + 7.3);
  // A third, quick and fine layer breaks up the blobs so the pattern reads as more random.
  const sparkle = valueNoise(x * 0.23 + t * 0.16 + 3.1, y * 0.23 - t * 0.12 + 11.9);
  let value = smoothstep(0.42, 0.9, slow * 0.5 + fine * 0.3 + sparkle * 0.2) * PEAK_DENSITY;
  if (pointer && pointer.strength > 0) {
    const dx = x - pointer.x;
    const dy = y - pointer.y;
    const r2 = pointer.radius * pointer.radius;
    const d2 = dx * dx + dy * dy;
    if (d2 < r2) {
      const k = 1 - d2 / r2;
      value += k * k * POINTER_BOOST * pointer.strength;
    }
  }
  return Math.min(1, Math.max(0, value));
}

/** Whether a cell is lit: the field against the Bayer threshold. */
export function isLit(x: number, y: number, t: number, pointer?: DitherPointer | null): boolean {
  return fieldAt(x, y, t, pointer) > bayerThreshold(x, y);
}

/** 0 (field blue) to 1 (signal orange): a second, much slower noise plus a little per-cell grain. */
export function orangeness(x: number, y: number, t: number): number {
  const base = fbm(x * 0.022 + 120 + t * 0.012, y * 0.022 + 40 - t * 0.01, 2);
  return base + (hash2(x, y) - 0.5) * 0.18;
}

export type Rgb = { r: number; g: number; b: number };

/** Parses `#rgb`, `#rrggbb` or `rgb(r, g, b)`; null when it is none of these. */
export function parseColor(value: string): Rgb | null {
  const text = value.trim();
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(text);
  if (hex) {
    const digits = hex[1].length === 3 ? [...hex[1]].map((c) => c + c).join('') : hex[1];
    const n = parseInt(digits, 16);
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
  }
  const rgb = /^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/i.exec(text);
  return rgb ? { r: Number(rgb[1]), g: Number(rgb[2]), b: Number(rgb[3]) } : null;
}

/**
 * The size of one dot in CSS px for a gutter width: 4 px up to a 120 px gutter, then 6 px, then
 * 8 px, so the work per frame stays flat on wide screens.
 */
export function cellSize(gutter: number): number {
  if (gutter <= 120) return 3;
  if (gutter <= 240) return 4;
  return 5;
}

/** The frame's widest (`--frame-max` in tokens.css). */
export const FRAME_MAX = 1440;

/** The width of each side gutter beside the frame, matching the `frame` utility. */
export function gutterWidth(viewportWidth: number): number {
  const margin = viewportWidth < 900 ? 20 : 40;
  const frame = Math.min(FRAME_MAX, viewportWidth - 2 * margin);
  return Math.max(0, (viewportWidth - frame) / 2);
}
