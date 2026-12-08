/**
 * The geometry of the room's zoom (spec phase 7 §2): pure functions, no DOM.
 *
 * The room layer is always a viewport-sized box (fixed, inset 0). To make it look like it sits in
 * a smaller rectangle (the home prompt cell, the nav button), it is scaled down uniformly and moved
 * (a transform), then clipped (clip-path inset) to that rectangle's shape. The scale is the
 * "cover" fit of the viewport into the rectangle, so the clip only ever crops one axis. The photo
 * inside the layer gets its own scale so that, clipped, it shows exactly what the cell's own
 * object-fit: cover photo shows. Animating all of it to the identity grows the box to full screen.
 */

export type Size = { width: number; height: number };
export type Box = Size & { x: number; y: number };
export type Insets = { top: number; right: number; bottom: number; left: number };

export type Flip = {
  /** Translate of the layer, CSS px (transform-origin at its top-left corner). */
  x: number;
  y: number;
  /** Uniform scale of the layer. */
  scale: number;
  /** clip-path inset on the layer, in the layer's own (unscaled) px. */
  inset: Insets;
  /** Corner radius of the clip, in the layer's own px (the on-screen radius divided by `scale`). */
  radius: number;
  /** Scale of the photo inside the layer (around its centre), so the framing matches the cell. */
  innerScale: number;
};

/** The layer at rest: full screen, nothing clipped. */
export const IDENTITY: Flip = {
  x: 0,
  y: 0,
  scale: 1,
  inset: { top: 0, right: 0, bottom: 0, left: 0 },
  radius: 0,
  innerScale: 1,
};

/** The scale at which `content` covers `box` (object-fit: cover). */
export function coverScale(box: Size, content: Size): number {
  return Math.max(box.width / content.width, box.height / content.height);
}

const round = (value: number) => Math.round(value * 1000) / 1000;

export type FlipOptions = {
  /** The rectangle's on-screen corner radius (CSS px); clamped to half its shorter side. */
  radius?: number;
  /** Intrinsic size of the photo the layer shows (cover-fitted, centred). */
  image?: Size;
  /**
   * The box the rectangle's own photo is drawn in (cover-fitted, centred), when it differs from
   * the rectangle (the prompt photo is scaled up a little on hover). Defaults to the rectangle.
   */
  imageBox?: Size;
};

/**
 * The transform, clip and photo scale that make a viewport-sized layer look like `rect`. Null
 * when either box is empty (nothing to grow from: the caller fades instead).
 */
export function flipToRect(viewport: Size, rect: Box, options: FlipOptions = {}): Flip | null {
  if (viewport.width <= 0 || viewport.height <= 0 || rect.width <= 0 || rect.height <= 0) {
    return null;
  }
  const scale = coverScale(rect, viewport);
  // What stays visible of the layer, in its own px: the rectangle's size, unscaled, centred.
  const insetX = Math.max(0, (viewport.width - rect.width / scale) / 2);
  const insetY = Math.max(0, (viewport.height - rect.height / scale) / 2);
  const radius = Math.max(0, Math.min(options.radius ?? 0, rect.width / 2, rect.height / 2));

  let innerScale = 1;
  const { image } = options;
  if (image && image.width > 0 && image.height > 0) {
    const box = options.imageBox ?? rect;
    // On screen the layer's photo is drawn at coverScale(viewport) × scale; the cell draws its
    // photo at coverScale(box). The ratio makes the two the same.
    innerScale = coverScale(box, image) / (scale * coverScale(viewport, image));
  }

  return {
    x: round(rect.x + rect.width / 2 - (scale * viewport.width) / 2),
    y: round(rect.y + rect.height / 2 - (scale * viewport.height) / 2),
    scale: Math.round(scale * 1e6) / 1e6,
    inset: { top: round(insetY), right: round(insetX), bottom: round(insetY), left: round(insetX) },
    radius: round(radius / scale),
    innerScale: Math.round(innerScale * 1e6) / 1e6,
  };
}

/** The clip-path for an inset and radius, in the one shape GSAP can interpolate between. */
export function clipPath({ top, right, bottom, left }: Insets, radius: number): string {
  return `inset(${top}px ${right}px ${bottom}px ${left}px round ${radius}px)`;
}

/** Where the layer's visible box lands on screen for a Flip (the inverse, for checks). */
export function visibleBox(viewport: Size, flip: Flip): Box {
  const { x, y, scale, inset } = flip;
  return {
    x: x + inset.left * scale,
    y: y + inset.top * scale,
    width: (viewport.width - inset.left - inset.right) * scale,
    height: (viewport.height - inset.top - inset.bottom) * scale,
  };
}

/** True when any part of `rect` is inside the viewport. */
export function isOnScreen(rect: Box, viewport: Size): boolean {
  return (
    rect.width > 0 &&
    rect.height > 0 &&
    rect.x < viewport.width &&
    rect.y < viewport.height &&
    rect.x + rect.width > 0 &&
    rect.y + rect.height > 0
  );
}

/** The scroll position that puts `rect` (measured now) in the middle of the viewport. */
export function centredScrollTop(rect: Box, scrollY: number, viewportHeight: number): number {
  return Math.max(0, Math.round(scrollY + rect.y - (viewportHeight - rect.height) / 2));
}

/**
 * A click the room should take over: the main button, no modifier keys (those open the link in a
 * new tab or window, which the browser does), and nobody else handled it.
 */
export function isPlainClick(event: {
  button: number;
  metaKey: boolean;
  ctrlKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
  defaultPrevented: boolean;
}): boolean {
  return (
    event.button === 0 &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.shiftKey &&
    !event.altKey &&
    !event.defaultPrevented
  );
}

/**
 * The box (layer px) that draws `image` cover-fitted to the viewport without cropping it: same
 * size as object-fit: cover draws it, centred. Scaled around its centre it still covers whatever
 * part of the layer is visible, where an element cropped to the layer would leave gaps.
 */
export function coverBox(viewport: Size, image: Size): Box {
  const scale = coverScale(viewport, image);
  const width = image.width * scale;
  const height = image.height * scale;
  return {
    x: round((viewport.width - width) / 2),
    y: round((viewport.height - height) / 2),
    width: round(width),
    height: round(height),
  };
}
