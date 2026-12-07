import 'server-only';
import { getPages } from '@/content';
import type { RoomLive } from '@/lib/live/types';
import { liveData } from './live';
import { bikeTag } from './strava';

/**
 * Builds the live data the room draws from `liveData()`. A null field means the object draws its
 * static fallback. Nothing here may carry a secret, private data or coordinates.
 */
export async function roomLive(): Promise<RoomLive> {
  const live = await liveData();
  return {
    commit: live.commits[0] ?? null,
    track: live.track,
    bikeTag: bikeTag(live.moves, getPages().live.strava),
    mapPaths: live.mapPaths,
  };
}
