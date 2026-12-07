import 'server-only';
import { z } from 'zod';
import {
  decodePolyline,
  projectRoute,
  projectRoutes,
  ROUTE_BOX,
  startOfYear,
  totalsByType,
  trimRoute,
  WALL_MAP_BOX,
  type Activity,
  type LatLng,
  type MovesSummary,
} from '@/lib/live';
import {
  activityTypeOf,
  bikeTag as bikeTagText,
  isPublicActivity,
  isVirtualType,
  nearbyRoutes,
} from '@/lib/live/strava';
import { readStravaToken, writeStravaToken } from './db';
import { stravaConfig, type StravaConfig } from './env';
import { cached, describeError, FETCH_TIMEOUT_MS, HttpStatusError } from './swr';

/**
 * Strava (PRD §6.3, spec phase 4 §2.3): totals, the latest activities and their route shapes.
 *
 * Privacy, in the order it is applied:
 * 1. only activities visible to Everyone and not private count, for totals and lists alike;
 * 2. a route is decoded only here, trimmed ~500 m at both ends (dropped if too short), and
 *    projected into an SVG box; only that path string is cached or returned (ADR 0013).
 *    Coordinates, polylines and every other Strava field are dropped in this file.
 *
 * Tokens: the env refresh token is only the seed. Strava rotates refresh tokens, so each refresh
 * stores the new refresh token, access token and expiry in SQLite at once and later refreshes use
 * the stored one. The refresh runs inside the cached fetcher, so at most once an hour (ADR 0005).
 * Nothing here logs a token, a code or a response body.
 */

const TOKEN_URL = 'https://www.strava.com/oauth/token';
const ACTIVITIES_URL = 'https://www.strava.com/api/v3/athlete/activities';

/** Activities per page: Strava's maximum, so the all-time totals need the fewest requests. */
export const PAGE_SIZE = 200;
/** Hard cap on pages per refresh: 2 000 activities (all time for a personal account), 11 requests an hour at most. */
export const MAX_PAGES = 10;
/** Refresh the access token when it has less than this left. */
const EXPIRY_MARGIN_S = 5 * 60;
/** Recent activities kept for the lists (newest first). */
const RECENT_COUNT = 10;
/** Metres trimmed from each end of every route. */
const TRIM_M = 500;

const CACHE_KEY = 'strava:moves';
const MAX_AGE_MS = 60 * 60 * 1000;

const tokenSchema = z.object({
  access_token: z.string().min(1),
  refresh_token: z.string().min(1).optional(),
  expires_at: z.number(),
});

/** Only the fields used below; Zod drops the rest (start_latlng, names, ids…). */
const activitySchema = z.object({
  sport_type: z.string().nullish(),
  type: z.string().nullish(),
  distance: z.number().nonnegative(),
  moving_time: z.number().nonnegative(),
  start_date: z.string(),
  visibility: z.string().nullish(),
  private: z.boolean().nullish(),
  manual: z.boolean().nullish(),
  trainer: z.boolean().nullish(),
  map: z.object({ summary_polyline: z.string().nullish() }).nullish(),
});
type StravaActivity = z.infer<typeof activitySchema>;

/** What the cache holds: the summary and the wall map's paths. Never coordinates. */
type StravaData = { summary: MovesSummary; mapPaths: string[] };

async function requestToken(config: StravaConfig, refreshToken: string) {
  const response = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: config.clientId,
      client_secret: config.clientSecret,
      grant_type: 'refresh_token',
      refresh_token: refreshToken,
    }),
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });
  if (!response.ok) throw new HttpStatusError(response.status);
  const parsed = tokenSchema.safeParse(await response.json());
  if (!parsed.success) throw new TypeError('Strava token response has an unexpected shape');
  const token = {
    refreshToken: parsed.data.refresh_token ?? refreshToken,
    accessToken: parsed.data.access_token,
    expiresAt: parsed.data.expires_at,
  };
  try {
    writeStravaToken(token);
  } catch (error) {
    // Strava has already retired the old refresh token: without the new one saved, the next
    // refresh fails until the owner authorises the app again. Say so on its own line.
    console.error(
      `[live] strava: could not save the new refresh token (${describeError(error)}); check that DATA_DIR is writable`,
    );
  }
  return token.accessToken;
}

/** A usable access token: the stored one while it has 5 minutes left, else a refreshed one. */
async function accessToken(config: StravaConfig): Promise<string> {
  const stored = readStravaToken();
  const nowS = Math.floor(Date.now() / 1000);
  if (stored?.accessToken && stored.expiresAt !== null && stored.expiresAt - nowS > EXPIRY_MARGIN_S)
    return stored.accessToken;

  const refreshToken = stored?.refreshToken ?? config.refreshToken;
  try {
    return await requestToken(config, refreshToken);
  } catch (error) {
    // The owner re-authorised and put a new seed in the env: the stored token is dead, try it.
    const rejected =
      error instanceof HttpStatusError && (error.status === 400 || error.status === 401);
    if (rejected && refreshToken !== config.refreshToken) {
      return requestToken(config, config.refreshToken);
    }
    throw error;
  }
}

/** All pages of the athlete's activities, newest first, up to MAX_PAGES. */
async function fetchActivities(token: string): Promise<StravaActivity[]> {
  const activities: StravaActivity[] = [];
  for (let page = 1; page <= MAX_PAGES; page++) {
    const url = `${ACTIVITIES_URL}?per_page=${PAGE_SIZE}&page=${page}`;
    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });
    if (!response.ok) throw new HttpStatusError(response.status);
    const body: unknown = await response.json();
    if (!Array.isArray(body)) throw new TypeError('Strava activities response is not a list');
    for (const item of body) {
      const parsed = activitySchema.safeParse(item);
      if (parsed.success) activities.push(parsed.data);
    }
    if (body.length < PAGE_SIZE) break;
  }
  return activities;
}

type PublicActivity = { activity: Activity; route: LatLng[] };

/**
 * Public, known-kind activities, newest first, each with its trimmed route ([] when there is no
 * real one: manual, virtual, trainer, no map, or too short once trimmed).
 */
function publicActivities(raw: StravaActivity[]): PublicActivity[] {
  const result: PublicActivity[] = [];
  for (const item of raw) {
    if (!isPublicActivity(item)) continue;
    const type = activityTypeOf(item.sport_type, item.type);
    if (!type) continue;
    const startMs = new Date(item.start_date).getTime();
    if (Number.isNaN(startMs)) continue;
    const polyline = item.map?.summary_polyline;
    const hasRoute =
      !!polyline &&
      item.manual !== true &&
      item.trainer !== true &&
      !isVirtualType(item.sport_type, item.type);
    result.push({
      activity: {
        type,
        distanceM: Math.round(item.distance),
        movingS: Math.round(item.moving_time),
        startDate: new Date(startMs).toISOString(),
      },
      route: hasRoute ? trimRoute(decodePolyline(polyline), TRIM_M) : [],
    });
  }
  return result.sort(
    (a, b) => new Date(b.activity.startDate).getTime() - new Date(a.activity.startDate).getTime(),
  );
}

/** Builds what is cached: totals from public activities, the recent list, the wall map paths. */
function summarise(raw: StravaActivity[], now: Date | number = Date.now()): StravaData | null {
  const items = publicActivities(raw);
  if (items.length === 0) return null;

  const recentItems = items.slice(0, RECENT_COUNT);
  const recent = recentItems.map(({ activity, route }): Activity => {
    if (route.length < 2) return activity;
    const path = projectRoute(route, ROUTE_BOX.width, ROUTE_BOX.height, ROUTE_BOX.padding);
    return path ? { ...activity, path } : activity;
  });

  const mapRoutes = nearbyRoutes(recentItems.map(({ route }) => route));
  const mapPaths = projectRoutes(
    mapRoutes,
    WALL_MAP_BOX.width,
    WALL_MAP_BOX.height,
    WALL_MAP_BOX.padding,
  ).filter(Boolean);

  const totals = totalsByType(
    items.map(({ activity }) => activity),
    startOfYear(now),
  );
  return { summary: { ...totals, recent }, mapPaths };
}

async function fetchStrava(config: StravaConfig): Promise<StravaData | null> {
  const token = await accessToken(config);
  return summarise(await fetchActivities(token));
}

/** The cached Strava data, or null when Strava is not set up, has nothing public, or failed. */
async function stravaData(): Promise<StravaData | null> {
  const config = stravaConfig();
  if (!config) return null;
  return cached<StravaData | null>({
    key: CACHE_KEY,
    maxAgeMs: MAX_AGE_MS,
    fetcher: () => fetchStrava(config),
    fallback: null,
  });
}

/** Totals, this year and all time, and the 10 newest public activities; null for the fallback. */
export async function movesSummary(): Promise<MovesSummary | null> {
  return (await stravaData())?.summary ?? null;
}

/** The wall map's route paths (in WALL_MAP_BOX); null for the decorative fallback. */
export async function wallMapPaths(): Promise<string[] | null> {
  const paths = (await stravaData())?.mapPaths;
  return paths && paths.length > 0 ? paths : null;
}

/** The bike tag ("312 km this year"); null without rides this year. Labels: content `live.strava`. */
export function bikeTag(summary: MovesSummary | null, labels: { bikeTag: string }): string | null {
  return bikeTagText(summary, labels.bikeTag);
}
