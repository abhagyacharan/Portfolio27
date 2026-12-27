import { describe, expect, it } from 'vitest';
import { hangPhotos } from './wall';

const flat = { width: 4, height: 3 };
const upright = { width: 3, height: 4 };

describe('hangPhotos', () => {
  it('starts from left to right and ends every column on one line', () => {
    const { places } = hangPhotos([upright, flat, flat, flat, upright, flat, upright], 3);
    expect(places.slice(0, 3).map(({ left }) => left)).toEqual([0, 1 / 3, 2 / 3]);
    const ends = new Map<number, number>();
    for (const { left, top, height } of places) {
      ends.set(left, Math.max(ends.get(left) ?? 0, top + height));
    }
    for (const end of ends.values()) expect(end).toBeCloseTo(1);
  });
  it('leaves no empty column when there are few photos', () => {
    expect(hangPhotos([flat], 3)).toEqual({
      places: [{ left: 0, width: 1, top: 0, height: 1 }],
      tall: 0.75,
    });
    expect(hangPhotos([], 3).places).toEqual([]);
  });
});
