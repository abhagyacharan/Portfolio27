import { describe, expect, it } from 'vitest';
import { avgSpeedKmh, yearTotals } from './stats';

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

describe('yearTotals', () => {
  const rides = [
    { date: '2026-03-01', distanceKm: 100.5, duration: 120 },
    { date: '2026-11-20', distanceKm: 50.25, duration: 70 },
    { date: '2025-12-31', distanceKm: 300, duration: 400 },
  ];
  it('counts only rides in the year', () => {
    expect(yearTotals(rides, 2026)).toEqual({ count: 2, km: 150.8 });
    expect(yearTotals(rides, 2025)).toEqual({ count: 1, km: 300 });
  });
  it('is zero for a year without rides', () => {
    expect(yearTotals(rides, 2024)).toEqual({ count: 0, km: 0 });
  });
});
