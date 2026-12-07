import type { LatLng } from './types';

/**
 * Route helpers for Strava summary polylines (ADR 0007): decode, trim the ends for privacy,
 * and project to an SVG path. Shape only, no map tiles.
 */

/** Decodes a Google encoded polyline into [lat, lng] pairs. Stops cleanly on malformed input. */
export function decodePolyline(encoded: string, precision = 5): LatLng[] {
  const factor = 10 ** precision;
  const points: LatLng[] = [];
  let index = 0;
  let lat = 0;
  let lng = 0;

  const next = (): number | null => {
    let result = 0;
    let shift = 0;
    let byte: number;
    do {
      if (index >= encoded.length) return null;
      byte = encoded.charCodeAt(index++) - 63;
      if (byte < 0 || byte > 63) return null;
      result |= (byte & 0x1f) << shift;
      shift += 5;
    } while (byte >= 0x20 && shift < 35);
    return result & 1 ? ~(result >> 1) : result >> 1;
  };

  while (index < encoded.length) {
    const dLat = next();
    const dLng = next();
    if (dLat === null || dLng === null) break;
    lat += dLat;
    lng += dLng;
    points.push([lat / factor, lng / factor]);
  }
  return points;
}

const EARTH_RADIUS_M = 6_371_000;
const toRad = (deg: number) => (deg * Math.PI) / 180;

/** Great-circle distance in metres between two [lat, lng] points. */
export function haversine(a: LatLng, b: LatLng): number {
  const dLat = toRad(b[0] - a[0]);
  const dLng = toRad(b[1] - a[1]);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a[0])) * Math.cos(toRad(b[0])) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** Total length of a route in metres. */
export function routeLength(points: LatLng[]): number {
  let total = 0;
  for (let i = 1; i < points.length; i++) total += haversine(points[i - 1]!, points[i]!);
  return total;
}

/** Routes shorter than this are dropped entirely: after trimming, too little would be left. */
export const MIN_ROUTE_M = 1200;

function lerp(a: LatLng, b: LatLng, t: number): LatLng {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}

/**
 * Removes `metres` of route from both ends (cutting inside a segment where needed), so start
 * and finish (often home) are not shown. Returns [] when the route is shorter than
 * `minLengthM` (or shorter than both cuts), so nothing near home is revealed.
 */
export function trimRoute(points: LatLng[], metres = 500, minLengthM = MIN_ROUTE_M): LatLng[] {
  if (points.length < 2) return [];
  const cumulative: number[] = [0];
  for (let i = 1; i < points.length; i++) {
    cumulative.push(cumulative[i - 1]! + haversine(points[i - 1]!, points[i]!));
  }
  const total = cumulative[cumulative.length - 1]!;
  const from = metres;
  const to = total - metres;
  if (total < minLengthM || to <= from) return [];

  const pointAt = (distance: number): LatLng => {
    for (let i = 1; i < points.length; i++) {
      if (cumulative[i]! >= distance) {
        const length = cumulative[i]! - cumulative[i - 1]!;
        const t = length > 0 ? (distance - cumulative[i - 1]!) / length : 0;
        return lerp(points[i - 1]!, points[i]!, t);
      }
    }
    return points[points.length - 1]!;
  };

  const result: LatLng[] = [pointAt(from)];
  for (let i = 0; i < points.length; i++) {
    if (cumulative[i]! > from && cumulative[i]! < to) result.push(points[i]!);
  }
  result.push(pointAt(to));
  return result;
}

const round = (value: number) => Math.round(value * 10) / 10;

/**
 * Projects several routes into one width × height frame (equirectangular with a cos(latitude)
 * correction), fitted inside `padding` and centred. One SVG path `d` per route ("" if empty).
 */
export function projectRoutes(
  routes: LatLng[][],
  width: number,
  height: number,
  padding = 0,
): string[] {
  const all = routes.flat();
  if (all.length === 0) return routes.map(() => '');

  let minLat = Infinity;
  let maxLat = -Infinity;
  for (const [lat] of all) {
    minLat = Math.min(minLat, lat);
    maxLat = Math.max(maxLat, lat);
  }
  const kx = Math.cos(toRad((minLat + maxLat) / 2));
  const project = ([lat, lng]: LatLng): [number, number] => [lng * kx, -lat];

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const point of all) {
    const [x, y] = project(point);
    minX = Math.min(minX, x);
    maxX = Math.max(maxX, x);
    minY = Math.min(minY, y);
    maxY = Math.max(maxY, y);
  }

  const innerW = Math.max(0, width - 2 * padding);
  const innerH = Math.max(0, height - 2 * padding);
  const spanX = maxX - minX;
  const spanY = maxY - minY;
  const scales = [spanX > 0 ? innerW / spanX : Infinity, spanY > 0 ? innerH / spanY : Infinity];
  const fitted = Math.min(...scales);
  const scale = Number.isFinite(fitted) ? fitted : 0;
  const offsetX = (width - spanX * scale) / 2;
  const offsetY = (height - spanY * scale) / 2;

  return routes.map((route) =>
    route
      .map((point, i) => {
        const [x, y] = project(point);
        const px = round(offsetX + (x - minX) * scale);
        const py = round(offsetY + (y - minY) * scale);
        return `${i === 0 ? 'M' : 'L'}${px} ${py}`;
      })
      .join(' '),
  );
}

/** One route as an SVG path `d`, fitted and centred in width × height. */
export function projectRoute(points: LatLng[], width: number, height: number, padding = 0): string {
  return projectRoutes([points], width, height, padding)[0]!;
}
