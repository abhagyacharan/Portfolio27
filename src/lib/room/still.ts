/** The still (public/room-preview.png) and where things sit on it. */

/** Pixel size of public/room-preview.png. */
export const STILL_SIZE = { width: 1600, height: 1000 } as const;

/** A point on the still, in percent of its width (x) and height (y). */
export type StillPoint = { x: number; y: number };

/**
 * Where a point on the still lands inside a container that shows the still with
 * `object-fit: cover` (centred), in CSS pixels from the container's top-left corner.
 */
export function coverPosition(
  point: StillPoint,
  container: { width: number; height: number },
  image: { width: number; height: number } = STILL_SIZE,
): { left: number; top: number } {
  const { width: cw, height: ch } = container;
  if (cw <= 0 || ch <= 0 || image.width <= 0 || image.height <= 0) {
    return { left: (point.x / 100) * Math.max(cw, 0), top: (point.y / 100) * Math.max(ch, 0) };
  }
  const scale = Math.max(cw / image.width, ch / image.height);
  const rw = image.width * scale;
  const rh = image.height * scale;
  return {
    left: (cw - rw) / 2 + (point.x / 100) * rw,
    top: (ch - rh) / 2 + (point.y / 100) * rh,
  };
}

/** True when a cover-positioned point is inside the container (with a margin in px). */
export function isInside(
  pos: { left: number; top: number },
  container: { width: number; height: number },
  margin = 0,
): boolean {
  return (
    pos.left >= margin &&
    pos.top >= margin &&
    pos.left <= container.width - margin &&
    pos.top <= container.height - margin
  );
}

/** Room for a hotspot label to the right of its dot (CSS px); nearer the edge it goes left. */
export const LABEL_ROOM = 140;

/** Which side of its dot a hotspot label goes, so it stays inside the room. */
export function labelSide(x: number, width: number): 'left' | 'right' {
  return x > width - LABEL_ROOM && x > LABEL_ROOM ? 'left' : 'right';
}
