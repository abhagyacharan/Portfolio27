type Sized = { width: number; height: number };
/** Where a photo is on the wall, in shares of the wall's own width (`left`, `width`) and height. */
export type Place = { left: number; width: number; top: number; height: number };

/**
 * Hangs photos in columns, each in the shortest one so far, so they read from left to right. The
 * columns are then stretched or squeezed a little to end on one line. `tall` is how many times as
 * tall as it is wide the whole wall is.
 */
export function hangPhotos(photos: Sized[], columns: number): { places: Place[]; tall: number } {
  const used = Math.min(columns, Math.max(1, photos.length));
  const heights = Array.from({ length: used }, () => 0);
  const hung = photos.map(({ width, height }) => {
    const column = heights.indexOf(Math.min(...heights));
    const top = heights[column]!;
    const own = height / width;
    heights[column] = top + own;
    return { column, top, own };
  });
  const level = heights.reduce((sum, height) => sum + height, 0) / used;
  return {
    places: hung.map(({ column, top, own }) => ({
      left: column / used,
      width: 1 / used,
      top: top / heights[column]!,
      height: own / heights[column]!,
    })),
    tall: level / used,
  };
}
