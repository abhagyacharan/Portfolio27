import 'server-only';
import { cache } from 'react';
import { getMusic, type MusicEntry } from '@/content';
import type { Commit, Contributions, MovesSummary, Track } from '@/lib/live/types';
import { contributions, latestCommits } from './github';
import { recentTrack, topAlbums } from './listenbrainz';
import { movesSummary } from './strava';

/**
 * Everything live a page can show, read once per render (React `cache`) from the SQLite cache.
 * Each source gives its fallback (empty, null) when it is not set up or fails, so callers only
 * decide what to show without data. Never holds secrets, private activities or coordinates.
 */
export type LiveData = {
  /** Newest first, at most 5; empty without GitHub. */
  commits: Commit[];
  /** The last year on GitHub, day by day; null without GitHub. */
  calendar: Contributions | null;
  /** The ListenBrainz track, or null (not set up, nothing played, failed). */
  liveTrack: Track | null;
  /** Public Strava activities only: totals and the 10 newest; null without Strava. */
  moves: MovesSummary | null;
  /** The albums on repeat with covers (ListenBrainz, at least 3), else the hand-written list. */
  albums: MusicEntry[];
};

/** The fewest live albums worth showing instead of the hand-written list. */
const MIN_LIVE_ALBUMS = 3;

export const liveData = cache(async (): Promise<LiveData> => {
  const [commits, calendar, liveTrack, moves, liveAlbums] = await Promise.all([
    latestCommits(),
    contributions(),
    recentTrack(),
    movesSummary(),
    topAlbums(),
  ]);
  const curated = getMusic();
  return {
    commits,
    calendar,
    liveTrack,
    moves,
    // At least a row of three, or the grid looks thin: until then, the hand-written list.
    albums: liveAlbums.length >= MIN_LIVE_ALBUMS ? liveAlbums : curated,
  };
});
