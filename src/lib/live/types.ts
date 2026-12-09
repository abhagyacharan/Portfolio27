/**
 * Shared, serialisable live-data shapes. They cross the server/client boundary, so dates are
 * ISO strings and nothing here may hold a secret, a raw polyline or private data.
 */

/** A [latitude, longitude] pair in degrees. */
export type LatLng = [number, number];

/** One public commit (GitHub push events in public repos only). */
export type Commit = {
  /** `owner/name`. */
  repo: string;
  /** First line of the commit message. */
  message: string;
  /** Public web URL of the commit. */
  url: string;
  /** ISO time of the push. */
  at: string;
};

export type ActivityType = 'run' | 'ride' | 'walk';

/** One public Strava activity, reduced to what the site shows. */
export type Activity = {
  type: ActivityType;
  distanceM: number;
  movingS: number;
  /** ISO start time. */
  startDate: string;
  /**
   * SVG path data for the route, trimmed ~500 m at both ends and then projected on the server into
   * ROUTE_BOX (ADR 0013). Never coordinates: latitude and longitude stay on the server.
   */
  path?: string;
};

export type TypeTotals = { count: number; distanceM: number; movingS: number };

/** Totals per activity type for one period. */
export type MovesTotals = Record<ActivityType, TypeTotals>;

/** Everything Life's rides section, the bike panel and the room need from Strava. */
export type MovesSummary = {
  thisYear: MovesTotals;
  allTime: MovesTotals;
  /** Newest first, at most 10. */
  recent: Activity[];
};

/** The record player's track: curated or live from ListenBrainz. */
export type Track = {
  title: string;
  artist: string;
  url?: string;
  nowPlaying: boolean;
  /** ISO time it was last played; absent while playing. */
  playedAt?: string;
  /** The album cover, served by this site (`/api/cover/<release>`), when one is known. */
  cover?: string;
};

/** The live data the room reads. Every field is optional: absent or null means "use the fallback". */
export type RoomLive = {
  /** Latest public commit, for the desk's left monitor. */
  commit?: Commit | null;
  /** The bike tag text, e.g. "312 km this year". */
  bikeTag?: string | null;
  /** Trimmed routes for the wall map, projected together into WALL_MAP_BOX (never coordinates). */
  mapPaths?: string[] | null;
  /** Current or last track for the record player. */
  track?: Track | null;
};

/** The box a single route is projected into (Life's Strava outings, the bike panel): an SVG viewBox. */
export const ROUTE_BOX = { width: 100, height: 100, padding: 8 } as const;

/** The box the wall map's routes are projected into: the map canvas in MovesCorner, in px. */
export const WALL_MAP_BOX = { width: 640, height: 394, padding: 48 } as const;
