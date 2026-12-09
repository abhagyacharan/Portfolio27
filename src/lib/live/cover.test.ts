import { describe, expect, it } from 'vitest';
import { coverPath, isCoverRoute, isMbid, rankAlbums, sameName } from './cover';

const A = '8513347a-e591-42b3-bf79-da6a1b96dc4a';
const B = 'c945d0df-5192-4276-bbb6-55667ac916cf';
const C = '00000000-0000-4000-8000-000000000001';

describe('isMbid / coverPath', () => {
  it('accepts only lower-case UUIDs', () => {
    expect(isMbid(A)).toBe(true);
    expect(isMbid(A.toUpperCase())).toBe(false);
    expect(isMbid('../etc/passwd')).toBe(false);
    expect(isMbid(`${A}/x`)).toBe(false);
    expect(isMbid(null)).toBe(false);
  });

  it('builds our route only for a valid id', () => {
    expect(coverPath(A)).toBe(`/api/cover/${A}`);
    expect(coverPath('nope')).toBeUndefined();
    expect(coverPath(undefined)).toBeUndefined();
    expect(isCoverRoute(`/api/cover/${A}`)).toBe(true);
    expect(isCoverRoute('/music/currents.jpg')).toBe(false);
  });
});

describe('rankAlbums', () => {
  it('ranks by plays, ties by recency, skips plays without a cover, and limits', () => {
    const plays = [
      { release: 'Orange', artist: 'Harris Jayaraj', coverRelease: B },
      { release: 'Guntur Kaaram', artist: 'Thaman S', coverRelease: A },
      { release: 'No Cover', artist: 'Someone' },
      { release: 'Guntur Kaaram', artist: 'Thaman S', coverRelease: A },
      { release: 'Third', artist: 'X', coverRelease: C },
    ];
    expect(rankAlbums(plays, 2)).toEqual([
      { title: 'Guntur Kaaram', artist: 'Thaman S', cover: `/api/cover/${A}` },
      { title: 'Orange', artist: 'Harris Jayaraj', cover: `/api/cover/${B}` },
    ]);
    expect(rankAlbums([], 3)).toEqual([]);
  });
});

describe('sameName', () => {
  it('ignores case, spaces and punctuation', () => {
    expect(sameName('Let It Happen', 'let it happen')).toBe(true);
    expect(sameName('Sunny M.R. & Arijit Singh', 'Sunny MR  Arijit Singh')).toBe(true);
    expect(sameName('A', 'B')).toBe(false);
    expect(sameName('', '')).toBe(false);
    expect(sameName(undefined, 'x')).toBe(false);
  });
});
