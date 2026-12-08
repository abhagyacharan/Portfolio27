import { describe, expect, it } from 'vitest';
import { avgSpeedKmh } from './stats';

describe('avgSpeedKmh', () => {
  it('divides distance by hours and rounds to one decimal', () => {
    expect(avgSpeedKmh(120, 150)).toBe(48);
    expect(avgSpeedKmh(100, 110)).toBe(54.5);
  });
  it('is 0 for missing or zero inputs', () => {
    expect(avgSpeedKmh(0, 60)).toBe(0);
    expect(avgSpeedKmh(60, 0)).toBe(0);
  });
});
