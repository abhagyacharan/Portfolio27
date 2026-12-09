import 'server-only';
import { z } from 'zod';
import type { Track } from '@/lib/live';
import type { MusicEntry } from '@/content';
import { listenbrainzConfig } from './env';
import { cached, HttpStatusError, FETCH_TIMEOUT_MS } from './swr';

/**
 * The record player's track from ListenBrainz (ADR 0019): what is playing now, else the last
 * listen. Public data read by username, no key. YouTube Music reaches ListenBrainz through a
 * scrobbler (Web Scrobbler on desktop, Pano Scrobbler on Android).
 */

const API = 'https://api.listenbrainz.org/1/user';
// Short: the now-playing line polls every 15 s (LiveTrack), and a song lasts a few minutes.
const MAX_AGE_MS = 10_000;

const listenSchema = z.object({
  listened_at: z.number().optional(),
  playing_now: z.boolean().optional(),
  track_metadata: z.object({
    artist_name: z.string().min(1),
    track_name: z.string().min(1),
    additional_info: z
      .object({
        // Web Scrobbler sends the page the track played on (the YouTube Music link).
        origin_url: z.string().optional(),
      })
      .partial()
      .optional(),
  }),
});

const responseSchema = z.object({
  payload: z.object({ listens: z.array(listenSchema) }),
});

function httpsUrl(value: string | undefined): string | undefined {
  if (!value) return undefined;
  try {
    return new URL(value).protocol === 'https:' ? value : undefined;
  } catch {
    return undefined;
  }
}

/**
 * Turns a ListenBrainz `playing-now` or `listens` body into a Track, or null when it is empty or
 * not the shape we expect. A listen that is not playing must carry its time.
 */
export function parseListen(body: unknown, nowPlaying: boolean): Track | null {
  const parsed = responseSchema.safeParse(body);
  if (!parsed.success) return null;
  const first = parsed.data.payload.listens[0];
  if (!first) return null;
  const meta = first.track_metadata;
  const track: Track = { title: meta.track_name, artist: meta.artist_name, nowPlaying };
  const url = httpsUrl(meta.additional_info?.origin_url);
  if (url) track.url = url;
  if (!nowPlaying) {
    const seconds = first.listened_at;
    if (seconds === undefined || !Number.isFinite(seconds)) return null;
    const played = new Date(seconds * 1000);
    if (Number.isNaN(played.getTime())) return null;
    track.playedAt = played.toISOString();
  }
  return track;
}

async function getJson(url: string): Promise<unknown> {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    headers: { 'User-Agent': 'portfolio27' },
  });
  if (!response.ok) throw new HttpStatusError(response.status);
  return response.json();
}

async function fetchRecent(user: string): Promise<Track | null> {
  const base = `${API}/${encodeURIComponent(user)}`;
  const playing = parseListen(await getJson(`${base}/playing-now`), true);
  if (playing) return playing;
  return parseListen(await getJson(`${base}/listens?count=1`), false);
}

/** The current or last played track, or null when ListenBrainz is not set up or fails. */
export async function recentTrack(): Promise<Track | null> {
  const config = listenbrainzConfig();
  if (!config) return null;
  return cached<Track | null>({
    key: 'listenbrainz:recent',
    maxAgeMs: MAX_AGE_MS,
    fetcher: () => fetchRecent(config.user),
    fallback: null,
  });
}

/**
 * What the record player and the terminal's `play` show: the live track, else the first curated
 * entry (never marked as playing, no time).
 */
export function currentTrack(live: Track | null, curated: readonly MusicEntry[]): Track | null {
  if (live) return live;
  const first = curated[0];
  if (!first) return null;
  const track: Track = { title: first.title, artist: first.artist, nowPlaying: false };
  const url = httpsUrl(first.link);
  if (url) track.url = url;
  return track;
}
