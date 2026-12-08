import { describe, expect, it } from 'vitest';
import { timelinePositions } from './timeline';

describe('timelinePositions', () => {
  it('puts three entries at 0, 40 and 80', () => {
    expect(timelinePositions(3)).toEqual([0, 40, 80]);
  });
  it('spreads other counts over 0 to 80', () => {
    expect(timelinePositions(2)).toEqual([0, 80]);
    expect(timelinePositions(5)).toEqual([0, 20, 40, 60, 80]);
  });
  it('handles none and one', () => {
    expect(timelinePositions(0)).toEqual([]);
    expect(timelinePositions(1)).toEqual([0]);
  });
});
