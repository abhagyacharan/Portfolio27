import { describe, expect, it } from 'vitest';
import {
  decodePolyline,
  haversine,
  projectRoute,
  projectRoutes,
  routeLength,
  trimRoute,
} from './route';
import type { LatLng } from './types';

/** A straight line north from Hyderabad, `n` points `stepM` metres apart. */
function lineNorth(n: number, stepM: number): LatLng[] {
  const degPerM = 1 / 111_195; // metres per degree of latitude on a 6371 km sphere
  return Array.from({ length: n }, (_, i) => [17.385 + i * stepM * degPerM, 78.4867] as LatLng);
}

describe('decodePolyline', () => {
  it('decodes the reference example', () => {
    // From Google's polyline algorithm documentation.
    expect(decodePolyline('_p~iF~ps|U_ulLnnqC_mqNvxq`@')).toEqual([
      [38.5, -120.2],
      [40.7, -120.95],
      [43.252, -126.453],
    ]);
  });

  it('returns [] for an empty string and stops on truncated input', () => {
    expect(decodePolyline('')).toEqual([]);
    expect(decodePolyline('_p~iF~ps|U_ulL')).toEqual([[38.5, -120.2]]);
  });
});

describe('haversine and routeLength', () => {
  it('measures one degree of latitude as about 111 km', () => {
    expect(haversine([0, 0], [1, 0])).toBeCloseTo(111_195, -1);
  });

  it('sums segments', () => {
    expect(routeLength(lineNorth(11, 100))).toBeCloseTo(1000, 0);
    expect(routeLength([])).toBe(0);
  });
});

describe('trimRoute', () => {
  it('drops about 500 m from both ends', () => {
    const route = lineNorth(31, 100); // 3 km
    const trimmed = trimRoute(route);
    expect(haversine(route[0]!, trimmed[0]!)).toBeCloseTo(500, 0);
    expect(haversine(route.at(-1)!, trimmed.at(-1)!)).toBeCloseTo(500, 0);
    expect(routeLength(trimmed)).toBeCloseTo(2000, 0);
  });

  it('cuts inside long segments rather than keeping the endpoints', () => {
    const route: LatLng[] = [lineNorth(1, 0)[0]!, lineNorth(2, 3000)[1]!]; // one 3 km segment
    const trimmed = trimRoute(route);
    expect(trimmed).toHaveLength(2);
    expect(haversine(route[0]!, trimmed[0]!)).toBeCloseTo(500, 0);
    expect(haversine(route[1]!, trimmed[1]!)).toBeCloseTo(500, 0);
  });

  it('never keeps a point within the trimmed distance of either end', () => {
    const route = lineNorth(200, 13);
    const start = route[0]!;
    const end = route.at(-1)!;
    for (const point of trimRoute(route)) {
      expect(haversine(start, point)).toBeGreaterThanOrEqual(499.9);
      expect(haversine(end, point)).toBeGreaterThanOrEqual(499.9);
    }
  });

  it('returns [] for routes shorter than about 1.2 km', () => {
    expect(trimRoute(lineNorth(12, 100))).toEqual([]); // 1.1 km
    expect(trimRoute(lineNorth(2, 0))).toEqual([]);
    expect(trimRoute([])).toEqual([]);
    expect(trimRoute(lineNorth(1, 0))).toEqual([]);
  });

  it('accepts other distances', () => {
    expect(routeLength(trimRoute(lineNorth(31, 100), 1000, 2500))).toBeCloseTo(1000, 0);
    expect(trimRoute(lineNorth(21, 100), 1000, 0)).toEqual([]); // nothing left between the cuts
  });
});

describe('projectRoute', () => {
  const coords = (d: string) =>
    d
      .split(/[ML]/)
      .filter(Boolean)
      .map((pair) => pair.trim().split(' ').map(Number) as [number, number]);

  it('returns "" for an empty route', () => {
    expect(projectRoute([], 100, 100)).toBe('');
  });

  it('builds an M…L path that fits inside the padding and is centred', () => {
    const route: LatLng[] = [
      [17.38, 78.48],
      [17.4, 78.48],
      [17.4, 78.5],
    ];
    const d = projectRoute(route, 200, 100, 10);
    expect(d.startsWith('M')).toBe(true);
    expect(d.split('L')).toHaveLength(3);
    const points = coords(d);
    const xs = points.map((p) => p[0]);
    const ys = points.map((p) => p[1]);
    // Taller than wide (after the cos(lat) correction), so height fills the inner 80 px.
    expect(Math.min(...ys)).toBeCloseTo(10, 0);
    expect(Math.max(...ys)).toBeCloseTo(90, 0);
    // Centred horizontally.
    expect((Math.min(...xs) + Math.max(...xs)) / 2).toBeCloseTo(100, 0);
    // North is up: the first (southern) point is lower on screen than the second.
    expect(points[0]![1]).toBeGreaterThan(points[1]![1]);
  });

  it('applies the cos(latitude) correction to longitude', () => {
    // Equal degree spans at 60° latitude: the east-west span is half as wide.
    const d = projectRoute(
      [
        [60, 10],
        [61, 11],
      ],
      1000,
      1000,
    );
    const [[x1, y1], [x2, y2]] = coords(d);
    const ratio = Math.abs(x2! - x1!) / Math.abs(y2! - y1!);
    expect(ratio).toBeCloseTo(Math.cos((60.5 * Math.PI) / 180), 2);
  });

  it('centres a single point', () => {
    expect(projectRoute([[17.38, 78.48]], 100, 50)).toBe('M50 25');
  });
});

describe('projectRoutes', () => {
  it('puts several routes in one shared frame', () => {
    const [a, b] = projectRoutes(
      [
        [
          [0, 0],
          [0, 1],
        ],
        [
          [0, 2],
          [0, 3],
        ],
      ],
      300,
      100,
    );
    expect(a).toBe('M0 50 L100 50');
    expect(b).toBe('M200 50 L300 50');
  });

  it('keeps empty routes as ""', () => {
    expect(projectRoutes([[], [[1, 1]]], 10, 10)).toEqual(['', 'M5 5']);
    expect(projectRoutes([[]], 10, 10)).toEqual(['']);
  });
});
