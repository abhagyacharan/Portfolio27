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
  /** Route already trimmed ~500 m at both ends (never the raw polyline). */
  route?: LatLng[];
};

export type TypeTotals = { count: number; distanceM: number; movingS: number };

/** Totals per activity type for one period. */
export type MovesTotals = Record<ActivityType, TypeTotals>;

/** Everything `/moves`, the bike panel and the room need from Strava. */
export type MovesSummary = {
  thisYear: MovesTotals;
  allTime: MovesTotals;
  /** Newest first, at most 10. */
  recent: Activity[];
};

/** The record player's track: curated or live from Last.fm. */
export type Track = {
  title: string;
  artist: string;
  url?: string;
  nowPlaying: boolean;
  /** ISO time it was last played; absent while playing. */
  playedAt?: string;
};

/** The live data the room reads. Every field is optional: absent or null means "use the fallback". */
export type RoomLive = {
  /** Latest public commit, for the desk's left monitor. */
  commit?: Commit | null;
  /** The bike tag text, e.g. "312 km this year". */
  bikeTag?: string | null;
  /** Trimmed routes for the wall map. */
  routes?: LatLng[][] | null;
  /** Current or last track for the record player. */
  track?: Track | null;
};
