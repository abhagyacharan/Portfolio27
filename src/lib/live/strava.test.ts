import { describe, expect, it } from 'vitest';
import {
  activityLine,
  activityRouteLabel,
  activityStats,
  activityTypeOf,
  bikeTag,
  formatDayMonth,
  formatKm,
  formatSpeed,
  isPublicActivity,
  isVirtualType,
  nearbyRoutes,
  pathStart,
} from './strava';
import { emptyTotals } from './totals';
import type { Activity, LatLng, MovesSummary } from './types';

const LABELS = {
  types: { run: 'run', ride: 'ride', walk: 'walk' },
  activity: '{distance} {type} · {time}',
  routeLabel: 'Route of a {distance} {type}',
};

const NOW = new Date('2026-12-07T12:00:00Z');

const run: Activity = {
  type: 'run',
  distanceM: 5234,
  movingS: 1570,
  startDate: '2026-12-06T06:00:00Z',
};

describe('activityTypeOf', () => {
  it('maps runs, rides and walks, preferring sport_type', () => {
    expect(activityTypeOf('TrailRun', 'Run')).toBe('run');
    expect(activityTypeOf('VirtualRun')).toBe('run');
    expect(activityTypeOf('GravelRide', 'Ride')).toBe('ride');
    expect(activityTypeOf('EBikeRide')).toBe('ride');
    expect(activityTypeOf('Hike')).toBe('walk');
    expect(activityTypeOf(undefined, 'Walk')).toBe('walk');
  });

  it('drops everything else', () => {
    expect(activityTypeOf('Swim', 'Swim')).toBeNull();
    expect(activityTypeOf('Yoga')).toBeNull();
    expect(activityTypeOf(undefined, undefined)).toBeNull();
    expect(activityTypeOf('toString')).toBeNull();
  });

  it('knows the virtual kinds', () => {
    expect(isVirtualType('VirtualRide')).toBe(true);
    expect(isVirtualType(undefined, 'VirtualRun')).toBe(true);
    expect(isVirtualType('Ride', 'Ride')).toBe(false);
  });
});

describe('isPublicActivity', () => {
  it('accepts only visibility "everyone" without the private flag', () => {
    expect(isPublicActivity({ visibility: 'everyone', private: false })).toBe(true);
    expect(isPublicActivity({ visibility: 'everyone' })).toBe(true);
    expect(isPublicActivity({ visibility: 'everyone', private: true })).toBe(false);
    expect(isPublicActivity({ visibility: 'followers_only' })).toBe(false);
    expect(isPublicActivity({ visibility: 'only_me' })).toBe(false);
    expect(isPublicActivity({ private: false })).toBe(false);
    expect(isPublicActivity({ visibility: null })).toBe(false);
    expect(isPublicActivity({ visibility: 'Everyone' })).toBe(false);
  });
});

describe('formatKm and formatSpeed', () => {
  it('shows one decimal under 100 km, whole kilometres above, grouped', () => {
    expect(formatKm(0)).toBe('0.0');
    expect(formatKm(84_230)).toBe('84.2');
    expect(formatKm(1_204_500)).toBe('1,205');
    expect(formatKm(-5)).toBe('0.0');
  });

  it('gives km/h, or nothing without time or distance', () => {
    expect(formatSpeed(24_100, 3600)).toBe('24.1 km/h');
    expect(formatSpeed(0, 3600)).toBe('');
    expect(formatSpeed(1000, 0)).toBe('');
  });
});

describe('activity text', () => {
  it('fills the activity line and the route label', () => {
    expect(activityLine(run, LABELS, NOW)).toBe('5.2 km run · yesterday');
    expect(activityRouteLabel(run, LABELS)).toBe('Route of a 5.2 km run');
  });

  it('gives pace for runs and walks, speed for rides, then the moving time', () => {
    expect(activityStats(run)).toEqual(['5:00 /km', '26m']);
    expect(activityStats({ ...run, type: 'ride', distanceM: 24_100, movingS: 3600 })).toEqual([
      '24.1 km/h',
      '1h 00m',
    ]);
    expect(activityStats({ ...run, movingS: 0 })).toEqual([]);
  });
});

describe('bikeTag', () => {
  const summary = (rideM: number, rides: number): MovesSummary => {
    const thisYear = emptyTotals();
    thisYear.ride = { count: rides, distanceM: rideM, movingS: 1 };
    return { thisYear, allTime: thisYear, recent: [] };
  };

  it("fills this year's ride distance", () => {
    expect(bikeTag(summary(312_400, 9), '{distance} this year')).toBe('312 km this year');
  });

  it('is null without data or without a ride this year', () => {
    expect(bikeTag(null, '{distance} this year')).toBeNull();
    expect(bikeTag(undefined, '{distance} this year')).toBeNull();
    expect(bikeTag(summary(0, 0), '{distance} this year')).toBeNull();
  });
});

describe('nearbyRoutes', () => {
  const at = (lat: number, lng: number): LatLng[] => [
    [lat, lng],
    [lat + 0.01, lng + 0.01],
  ];

  it('keeps routes near the first one and drops faraway and empty ones', () => {
    const home1 = at(17.38, 78.48);
    const home2 = at(17.45, 78.4);
    const trip = at(12.97, 77.59);
    expect(nearbyRoutes([[], home1, trip, home2, [[17.4, 78.4]]])).toEqual([home1, home2]);
  });

  it('is empty without routes', () => {
    expect(nearbyRoutes([])).toEqual([]);
    expect(nearbyRoutes([[]])).toEqual([]);
  });
});

describe('formatDayMonth', () => {
  it('gives the day in Hyderabad', () => {
    expect(formatDayMonth('2026-12-06T06:00:00Z')).toBe('6 Dec');
    expect(formatDayMonth('2026-12-06T20:00:00Z')).toBe('7 Dec');
    expect(formatDayMonth('2026-12-31T18:30:00Z')).toBe('1 Jan');
  });

  it('is empty for an invalid date', () => {
    expect(formatDayMonth('nope')).toBe('');
  });
});

describe('pathStart', () => {
  it('reads the first point of a path', () => {
    expect(pathStart('M12.5 40 L20 30.1')).toEqual([12.5, 40]);
    expect(pathStart('M8 92')).toEqual([8, 92]);
  });

  it('is null for anything else', () => {
    expect(pathStart('')).toBeNull();
    expect(pathStart('L1 2')).toBeNull();
  });
});
