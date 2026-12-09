import { describe, expect, it } from 'vitest';
import {
  countDays,
  formatDateRange,
  formatDistance,
  formatDuration,
  formatRideDate,
} from './format';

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

describe('formatDateRange', () => {
  it('shows one day, a span in a month, across months and across years', () => {
    expect(formatDateRange('2026-11-15')).toBe('15 Nov 2026');
    expect(formatDateRange('2026-11-15', '2026-11-15')).toBe('15 Nov 2026');
    expect(formatDateRange('2027-01-12', '2027-01-15')).toBe('12–15 Jan 2027');
    expect(formatDateRange('2027-01-30', '2027-02-02')).toBe('30 Jan – 2 Feb 2027');
    expect(formatDateRange('2026-12-30', '2027-01-02')).toBe('30 Dec 2026 – 2 Jan 2027');
  });
});

describe('countDays', () => {
  it('counts both ends and falls back to one day', () => {
    expect(countDays('2026-12-19')).toBe(1);
    expect(countDays('2026-12-19', '2026-12-21')).toBe(3);
    expect(countDays('2026-12-21', '2026-12-19')).toBe(1);
  });
});
