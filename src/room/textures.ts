import { CanvasTexture, SRGBColorSpace } from 'three';

/**
 * A texture drawn with the 2D canvas API, like the prototype's canvasTex(). Call it once per
 * texture (module level or in a lazy getter), never per render.
 */
export function canvasTexture(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, width: number, height: number) => void,
): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (ctx) draw(ctx, width, height);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

/** Redraws a texture made by canvasTexture() (for example once a web font has loaded). */
export function redrawCanvasTexture(
  texture: CanvasTexture,
  draw: (ctx: CanvasRenderingContext2D, width: number, height: number) => void,
): void {
  const canvas = texture.image as HTMLCanvasElement;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  draw(ctx, canvas.width, canvas.height);
  texture.needsUpdate = true;
}

/** A lazily created value, so textures are only drawn in the browser, once. */
export function lazy<T>(create: () => T): () => T {
  let value: T | undefined;
  return () => (value ??= create());
}

/** Random number in [a, b). For decoration only (textures, leaf jitter). */
export const rand = (a: number, b: number) => a + Math.random() * (b - a);

/**
 * The CSS font-family list behind a next/font variable (for drawing text on a canvas), or the
 * fallback when it is not set.
 */
export function fontFamilyFromVar(variable: string, fallback: string): string {
  if (typeof document === 'undefined') return fallback;
  const value = getComputedStyle(document.documentElement).getPropertyValue(variable).trim();
  return value ? `${value}, ${fallback}` : fallback;
}
