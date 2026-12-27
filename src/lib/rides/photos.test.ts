import { describe, expect, it } from 'vitest';
import { pickPhotos } from './photos';

const photos = ['a', 'b', 'c', 'd'].map((src) => ({ src, width: 150, height: 100 }));
const names = (list: { src: string }[]) => list.map(({ src }) => src);

describe('pickPhotos', () => {
  it('puts the cover first, keeps the rest in order and stops when the row is full', () => {
    expect(names(pickPhotos(photos, 'c', 3.4))).toEqual(['c', 'a', 'b']);
  });
  it('takes more tall photos than wide ones', () => {
    const tall = photos.map((photo) => ({ ...photo, width: 75 }));
    expect(pickPhotos(tall, 'a', 3)).toHaveLength(4);
  });
  it('copes with a cover that is not among them, or no photos', () => {
    expect(names(pickPhotos(photos, 'x', 1))).toEqual(['a']);
    expect(pickPhotos([], 'x', 2)).toEqual([]);
  });
});
