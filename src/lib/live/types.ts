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

/** One day of the contribution calendar on a public GitHub profile. */
export type ContributionDay = {
  /** "2026-12-14". */
  date: string;
  /** How much for me: 0 is nothing, 4 the most. GitHub's own steps. */
  level: 0 | 1 | 2 | 3 | 4;
  count: number;
};

/** The last year of it, oldest day first. */
export type Contributions = { total: number; days: ContributionDay[] };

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

/** Everything Life's Strava section needs. */
export type MovesSummary = {
  thisYear: MovesTotals;
  allTime: MovesTotals;
  /** Newest first, at most 10. */
  recent: Activity[];
};

/** A track, from ListenBrainz. */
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

/** The box a single route is projected into (Life's Strava outings): an SVG viewBox. */
export const ROUTE_BOX = { width: 100, height: 100, padding: 8 } as const;
