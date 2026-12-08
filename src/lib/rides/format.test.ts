import { describe, expect, it } from 'vitest';
import { formatDistance, formatDuration, formatRideDate } from './format';

describe('ride formatting', () => {
  it('formats durations', () => {
    expect(formatDuration(135)).toBe('2 h 15 min');
    expect(formatDuration(120)).toBe('2 h');
    expect(formatDuration(45)).toBe('45 min');
    expect(formatDuration(0)).toBe('0 min');
    expect(formatDuration(330.4)).toBe('5 h 30 min');
  });
  it('formats dates', () => {
    expect(formatRideDate('2026-11-05')).toBe('5 Nov 2026');
    expect(formatRideDate('nope')).toBe('nope');
  });
  it('formats distances', () => {
    expect(formatDistance(232)).toBe('232');
    expect(formatDistance(112.44)).toBe('112.4');
  });
});
