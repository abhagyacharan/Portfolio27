import 'server-only';
import { cache } from 'react';
import { getMusic } from '@/content';
import type { Commit, MovesSummary, Track } from '@/lib/live/types';
import { latestCommits } from './github';
import { currentTrack, recentTrack } from './listenbrainz';
import { movesSummary, wallMapPaths } from './strava';

/**
 * Everything live a page can show, read once per render (React `cache`) from the SQLite cache.
 * Each source gives its fallback (empty, null) when it is not set up or fails, so callers only
 * decide what to show without data. Never holds secrets, private activities or coordinates.
 */
export type LiveData = {
  /** Newest first, at most 5; empty without GitHub. */
  commits: Commit[];
  /** The ListenBrainz track, or null (not set up, nothing played, failed). */
  liveTrack: Track | null;
  /** The live track, else the first curated entry: what the record player and `play` show. */
  track: Track | null;
  /** Public Strava activities only: totals and the 10 newest; null without Strava. */
  moves: MovesSummary | null;
  /** Trimmed routes projected for the wall map (never coordinates); null for the decoration. */
  mapPaths: string[] | null;
};

export const liveData = cache(async (): Promise<LiveData> => {
  const [commits, liveTrack, moves, mapPaths] = await Promise.all([
    latestCommits(),
    recentTrack(),
    movesSummary(),
    wallMapPaths(),
  ]);
  return { commits, liveTrack, track: currentTrack(liveTrack, getMusic()), moves, mapPaths };
});
