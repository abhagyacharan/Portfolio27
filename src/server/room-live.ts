import 'server-only';
import type { RoomLive } from '@/lib/live/types';

/**
 * Builds the live data the room draws. Each source (GitHub, Strava, Last.fm) reads through the
 * SQLite cache (`cached()` in ./swr.ts) and gives null when it is not set up or fails, so the room
 * falls back object by object. Nothing here may carry a secret, private data or coordinates.
 */
export async function roomLive(): Promise<RoomLive> {
  return {};
}
