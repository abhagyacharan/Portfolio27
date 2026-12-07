import { fillTemplate } from '@/lib/room/template';
import { formatDistance, formatDuration, formatPace, timeAgo } from './format';
import { haversine } from './route';
import { IST_OFFSET_MINUTES } from './totals';
import type { Activity, ActivityType, LatLng, MovesSummary } from './types';

/**
 * Pure Strava helpers: which activities count and how they read. The network side (tokens,
 * fetching, caching) is src/server/strava.ts.
 */

/** Strava `sport_type` (or the older `type`) → the site's three kinds. Anything else is dropped. */
const KINDS: Readonly<Record<string, ActivityType>> = {
  Run: 'run',
  TrailRun: 'run',
  VirtualRun: 'run',
  Ride: 'ride',
  MountainBikeRide: 'ride',
  GravelRide: 'ride',
  EBikeRide: 'ride',
  EMountainBikeRide: 'ride',
  VirtualRide: 'ride',
  Walk: 'walk',
  Hike: 'walk',
};

/** Indoor or virtual kinds: they count in the totals but have no real route to draw. */
const VIRTUAL = new Set(['VirtualRun', 'VirtualRide']);

/** The site's kind for a Strava activity, preferring `sport_type`; null for kinds the site skips. */
export function activityTypeOf(
  sportType: string | null | undefined,
  type?: string | null,
): ActivityType | null {
  for (const name of [sportType, type]) {
    if (name && Object.hasOwn(KINDS, name)) return KINDS[name]!;
  }
  return null;
}

/** True for Strava's virtual kinds (Zwift and the like), whose map is not a real place. */
export function isVirtualType(sportType: string | null | undefined, type?: string | null): boolean {
  return VIRTUAL.has(sportType ?? '') || VIRTUAL.has(type ?? '');
}

/**
 * Only activities visible to Everyone count (CLAUDE.md, Security and privacy). A missing or
 * unknown visibility is not public, and `private: true` always wins.
 */
export function isPublicActivity(activity: {
  visibility?: string | null;
  private?: boolean | null;
}): boolean {
  return activity.visibility === 'everyone' && activity.private !== true;
}

const km = (fractionDigits: number) =>
  new Intl.NumberFormat('en', {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  });
const KM_1 = km(1);
const KM_0 = km(0);

/** Kilometres as a bare number for stat cells: 84 230 m → "84.2", 1 204 500 m → "1,205". */
export function formatKm(metres: number): string {
  const value = Math.max(0, metres) / 1000;
  return value < 100 ? KM_1.format(value) : KM_0.format(value);
}

/** Average speed: 24 100 m in 3600 s → "24.1 km/h". Empty when there is no time or distance. */
export function formatSpeed(distanceM: number, movingS: number): string {
  if (!(distanceM > 0) || !(movingS > 0)) return '';
  return `${((distanceM / movingS) * 3.6).toFixed(1)} km/h`;
}

/** The words around an activity: content `live.strava` (only the parts these helpers use). */
export type StravaLabels = {
  types: Record<ActivityType, string>;
  /** "{distance} {type} · {time}" */
  activity: string;
  /** "Route of a {distance} {type}" */
  routeLabel: string;
};

/** "5.2 km run · yesterday". */
export function activityLine(
  activity: Activity,
  labels: StravaLabels,
  now: Date | number = Date.now(),
): string {
  return fillTemplate(labels.activity, {
    distance: formatDistance(activity.distanceM),
    type: labels.types[activity.type],
    time: timeAgo(activity.startDate, now),
  });
}

/** The route drawing's accessible name: "Route of a 5.2 km run". */
export function activityRouteLabel(activity: Activity, labels: StravaLabels): string {
  return fillTemplate(labels.routeLabel, {
    distance: formatDistance(activity.distanceM),
    type: labels.types[activity.type],
  });
}

/** Pace for runs and walks, speed for rides, then the moving time; empty parts left out. */
export function activityStats(activity: Activity): string[] {
  const rate =
    activity.type === 'ride'
      ? formatSpeed(activity.distanceM, activity.movingS)
      : formatPace(activity.distanceM, activity.movingS);
  const parts = [rate, activity.movingS > 0 ? formatDuration(activity.movingS) : ''];
  return parts.filter(Boolean);
}

/**
 * The bike tag in the room: this year's ride distance in the content template
 * ("{distance} this year" → "312 km this year"). Null without data or without a ride this year.
 */
export function bikeTag(summary: MovesSummary | null | undefined, template: string): string | null {
  const rides = summary?.thisYear.ride;
  if (!rides || rides.count === 0) return null;
  return fillTemplate(template, { distance: formatDistance(rides.distanceM, 0) });
}

function centre(route: LatLng[]): LatLng {
  let minLat = Infinity;
  let maxLat = -Infinity;
  let minLng = Infinity;
  let maxLng = -Infinity;
  for (const [lat, lng] of route) {
    minLat = Math.min(minLat, lat);
    maxLat = Math.max(maxLat, lat);
    minLng = Math.min(minLng, lng);
    maxLng = Math.max(maxLng, lng);
  }
  return [(minLat + maxLat) / 2, (minLng + maxLng) / 2];
}

/**
 * The routes near the first (newest) non-empty one: within `maxM` metres, centre to centre. The
 * wall map projects its routes together, so one trip to another city would otherwise shrink
 * every home route to a dot. Order is kept; empty routes are dropped.
 */
export function nearbyRoutes(routes: LatLng[][], maxM = 30_000): LatLng[][] {
  const drawn = routes.filter((route) => route.length >= 2);
  const first = drawn[0];
  if (!first) return [];
  const anchor = centre(first);
  return drawn.filter((route) => haversine(anchor, centre(route)) <= maxM);
}

/** The first point of an SVG path from projectRoute ("M12.5 40 L…"), for the start dot. */
export function pathStart(d: string): [number, number] | null {
  const match = /^\s*M\s*(-?\d+(?:\.\d+)?)[\s,]+(-?\d+(?:\.\d+)?)/.exec(d);
  if (!match) return null;
  return [Number(match[1]), Number(match[2])];
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** The day an activity started, in Hyderabad: "2026-12-06T20:00:00Z" → "7 Dec". "" if invalid. */
export function formatDayMonth(iso: string, utcOffsetMinutes = IST_OFFSET_MINUTES): string {
  const ms = new Date(iso).getTime();
  if (Number.isNaN(ms)) return '';
  const local = new Date(ms + utcOffsetMinutes * 60_000);
  return `${local.getUTCDate()} ${MONTHS[local.getUTCMonth()]}`;
}
