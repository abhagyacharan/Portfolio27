/**
 * Camera framing for the isometric room, as plain math (no three.js) so it can be unit tested
 * and used to place the fallback hotspots over the still. The angles match prototype/index.html;
 * the framing fits the room and the road beside it (phase 6), shrunk in phase 7 with the room (8.4 units wide instead of 10).
 */

export type Vec3 = readonly [number, number, number];

export const CAMERA = {
  /** Horizontal angle around the room (radians). */
  theta: Math.PI / 4,
  /** Angle down from vertical (radians). */
  phi: 1.03,
  distance: 30,
  /** Where the camera looks when no object is open: the middle of the room and the road. */
  home: [-0.4, 1.65, -0.4] as Vec3,
  /**
   * World units visible vertically, at least; more on narrow screens so the room stays in frame.
   * Fits the top of the back corner (py +6.6 from home) and the front of the road's plinth
   * (py -6.6), 5% margin.
   */
  minViewHeight: 14,
  /** World units that must fit horizontally. */
  minViewWidth: 13.4,
  near: 0.1,
  far: 100,
  /** The camera starts this far out on load and eases in to 1 (skipped with reduced motion). */
  loadZoom: 0.86,
  /** Parallax swing at the edge of the canvas (radians). */
  parallaxTheta: 0.07,
  parallaxPhi: 0.035,
} as const;

/** World units the camera shows vertically for a canvas of this aspect ratio (width / height). */
export function viewHeight(aspect: number): number {
  if (!Number.isFinite(aspect) || aspect <= 0) return CAMERA.minViewHeight;
  return Math.max(CAMERA.minViewHeight, CAMERA.minViewWidth / aspect);
}

/** Orthographic frustum bounds (before zoom) for a canvas of this aspect ratio. */
export function frustum(aspect: number): {
  left: number;
  right: number;
  top: number;
  bottom: number;
} {
  const h = viewHeight(aspect);
  const w = h * (Number.isFinite(aspect) && aspect > 0 ? aspect : 1);
  return { left: -w / 2, right: w / 2, top: h / 2, bottom: -h / 2 };
}

/** Offset of the camera from its target for the given angles (writes into `out`). */
export function cameraOffset(
  theta: number,
  phi: number,
  distance: number,
  out: [number, number, number],
): [number, number, number] {
  out[0] = distance * Math.sin(phi) * Math.sin(theta);
  out[1] = distance * Math.cos(phi);
  out[2] = distance * Math.sin(phi) * Math.cos(theta);
  return out;
}

/**
 * Projects a world point to a position on the canvas, in percent of its width and height, for
 * the resting camera (no parallax). Used to work out where hotspots sit over the still.
 */
export function projectToCanvas(
  point: Vec3,
  aspect: number,
  zoom = 1,
  target: Vec3 = CAMERA.home,
): { x: number; y: number } {
  // Camera axes as three.js's lookAt builds them (up = +y).
  const z: [number, number, number] = [0, 0, 0];
  cameraOffset(CAMERA.theta, CAMERA.phi, 1, z);
  const xLen = Math.hypot(z[2], z[0]);
  const xAxis = [z[2] / xLen, 0, -z[0] / xLen] as const;
  const yAxis = [
    z[1] * xAxis[2] - z[2] * xAxis[1],
    z[2] * xAxis[0] - z[0] * xAxis[2],
    z[0] * xAxis[1] - z[1] * xAxis[0],
  ] as const;

  const d = [point[0] - target[0], point[1] - target[1], point[2] - target[2]] as const;
  const px = d[0] * xAxis[0] + d[1] * xAxis[1] + d[2] * xAxis[2];
  const py = d[0] * yAxis[0] + d[1] * yAxis[1] + d[2] * yAxis[2];

  const f = frustum(aspect);
  const ndcX = (px * zoom) / f.right;
  const ndcY = (py * zoom) / f.top;
  return { x: (ndcX * 0.5 + 0.5) * 100, y: (-ndcY * 0.5 + 0.5) * 100 };
}

export type FocusOffsetInput = {
  /** Canvas size in CSS pixels. */
  width: number;
  height: number;
  /** Frustum width in world units before zoom (camera.right - camera.left). */
  frustumWidth: number;
  /** The zoom the camera is easing to. */
  zoom: number;
  /** Phone layout: the panel is a bottom sheet instead of a side panel. */
  phone: boolean;
  /** Side panel width and its gap to the canvas edge, in CSS pixels (desktop). */
  panelWidth: number;
  panelGap: number;
  /** Bottom sheet height in CSS pixels (phone). */
  sheetHeight: number;
};

/**
 * How far to move the camera target from the object's centre, along the camera's right and up
 * axes (world units), so the object sits in the part of the canvas the panel leaves free: left
 * of the side panel on desktop, above the bottom sheet on phones. Writes into `out` so the
 * per-frame caller allocates nothing.
 */
export function focusOffset(
  input: FocusOffsetInput,
  out: { right: number; up: number },
): { right: number; up: number } {
  const { width, height, frustumWidth, zoom, phone, panelWidth, panelGap, sheetHeight } = input;
  out.right = 0;
  out.up = 0;
  if (width <= 0 || height <= 0 || zoom <= 0) return out;
  const worldPerPx = frustumWidth / zoom / width;
  if (phone) {
    const sheet = Math.max(0, Math.min(sheetHeight, height));
    out.up = -(sheet / 2) * worldPerPx;
  } else {
    // The panel never takes more than the canvas minus its gaps.
    const panel = Math.max(0, Math.min(panelWidth, width - 2 * panelGap));
    out.right = ((panel + panelGap) / 2) * worldPerPx;
  }
  return out;
}

/**
 * Share of the remaining distance to cover this frame for a smooth exponential ease.
 * Reduced motion jumps straight to the goal.
 */
export function easeFactor(dt: number, rate: number, reducedMotion: boolean): number {
  if (reducedMotion) return 1;
  if (!(dt > 0)) return 0;
  return 1 - Math.exp(-dt * rate);
}
