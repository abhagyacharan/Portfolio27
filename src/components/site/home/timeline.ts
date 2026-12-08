/** Where the solid line ends and the dashed "not yet" stretch begins, in percent of the bar. */
export const SOLID_END = 80;

/**
 * Left offsets (percent) of the timeline entries. Three entries sit at 0, 40 and 80; any other
 * count is spread evenly over 0 to 80. The last entry is always on the end of the solid line.
 */
export function timelinePositions(count: number): number[] {
  if (count <= 0) return [];
  if (count === 1) return [0];
  return Array.from({ length: count }, (_, i) => (i * SOLID_END) / (count - 1));
}
