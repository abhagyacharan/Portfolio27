import { describe, expect, it } from 'vitest';
import { emptyTotals, startOfYear, totalsByType } from './totals';
import type { Activity } from './types';

const activity = (type: Activity['type'], distanceM: number, startDate: string): Activity => ({
  type,
  distanceM,
  movingS: distanceM / 2,
  startDate,
});

describe('totalsByType', () => {
  it('sums per type for this year and all time', () => {
    const activities = [
      activity('run', 5000, '2026-03-01T06:00:00Z'),
      activity('run', 3000, '2025-11-01T06:00:00Z'),
      activity('ride', 20_000, '2026-01-01T00:00:00Z'),
      activity('walk', 1000, '2024-06-01T06:00:00Z'),
    ];
    const { thisYear, allTime } = totalsByType(activities, '2026-01-01T00:00:00Z');
    expect(thisYear).toEqual({
      run: { count: 1, distanceM: 5000, movingS: 2500 },
      ride: { count: 1, distanceM: 20_000, movingS: 10_000 },
      walk: { count: 0, distanceM: 0, movingS: 0 },
    });
    expect(allTime.run).toEqual({ count: 2, distanceM: 8000, movingS: 4000 });
    expect(allTime.walk.count).toBe(1);
  });

  it('gives zeros for no activities', () => {
    expect(totalsByType([], new Date())).toEqual({
      thisYear: emptyTotals(),
      allTime: emptyTotals(),
    });
  });
});

describe('startOfYear', () => {
  it('uses Hyderabad time by default', () => {
    // 1 Jan 2027 00:00 IST is 31 Dec 2026 18:30 UTC.
    expect(startOfYear(new Date('2026-12-31T19:00:00Z')).toISOString()).toBe(
      '2026-12-31T18:30:00.000Z',
    );
    expect(startOfYear(new Date('2026-12-31T18:00:00Z')).toISOString()).toBe(
      '2025-12-31T18:30:00.000Z',
    );
  });

  it('accepts another offset', () => {
    expect(startOfYear(Date.UTC(2026, 5, 1), 0).toISOString()).toBe('2026-01-01T00:00:00.000Z');
  });
});
