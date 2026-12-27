/** Where the solid line ends and the dashed stretch to what is next begins, in percent. */
export const SOLID_END = 80;

/**
 * Where the stops stand on the line, in percent: spread evenly over the solid part of it, so the last
 * one is always at its end. Three stand at 0, 40 and 80.
 */
export function stopsAt(count: number): number[] {
  if (count <= 1) return Array.from({ length: Math.max(0, count) }, () => 0);
  return Array.from({ length: count }, (_, index) => (index * SOLID_END) / (count - 1));
}
