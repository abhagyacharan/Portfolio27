import 'server-only';
import { z } from 'zod';
import type { Track } from '@/lib/live';
import type { MusicEntry } from '@/content';
import { lastfmConfig } from './env';
import { cached, HttpStatusError, FETCH_TIMEOUT_MS } from './swr';

/**
 * The record player's track from Last.fm (spec phase 4 §2.1). The API key is part of the request
 * URL, so nothing here logs a URL, an error message or a response body (swr.ts logs the key name
 * and the error's name or status only).
 */

const ENDPOINT = 'https://ws.audioscrobbler.com/2.0/';
const MAX_AGE_MS = 60_000;

const trackSchema = z.object({
  name: z.string().min(1),
  artist: z.object({ '#text': z.string().min(1) }),
  url: z.string().optional(),
  '@attr': z.object({ nowplaying: z.string().optional() }).optional(),
  date: z.object({ uts: z.coerce.number() }).optional(),
});

const responseSchema = z.object({
  recenttracks: z.object({ track: z.union([trackSchema, z.array(trackSchema)]) }),
});

function httpsUrl(value: string | undefined): string | undefined {
  if (!value) return undefined;
  try {
    return new URL(value).protocol === 'https:' ? value : undefined;
  } catch {
    return undefined;
  }
}

/** Turns a Last.fm response body into a Track, or null if it is not the shape we expect. */
export function parseRecentTrack(body: unknown): Track | null {
  const parsed = responseSchema.safeParse(body);
  if (!parsed.success) return null;
  const raw = parsed.data.recenttracks.track;
  const first = Array.isArray(raw) ? raw[0] : raw;
  if (!first) return null;

  const track: Track = {
    title: first.name,
    artist: first.artist['#text'],
    nowPlaying: first['@attr']?.nowplaying === 'true',
  };
  const url = httpsUrl(first.url);
  if (url) track.url = url;
  if (!track.nowPlaying) {
    const uts = first.date?.uts;
    if (uts === undefined || !Number.isFinite(uts)) return null;
    const played = new Date(uts * 1000);
    if (Number.isNaN(played.getTime())) return null;
    track.playedAt = played.toISOString();
  }
  return track;
}

async function fetchRecent(apiKey: string, user: string): Promise<Track | null> {
  const url = new URL(ENDPOINT);
  url.search = new URLSearchParams({
    method: 'user.getrecenttracks',
    user,
    api_key: apiKey,
    format: 'json',
    limit: '1',
  }).toString();
  const response = await fetch(url, {
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    headers: { 'User-Agent': 'portfolio27' },
  });
  if (!response.ok) throw new HttpStatusError(response.status);
  return parseRecentTrack(await response.json());
}

/** The current or last played track, or null when Last.fm is not set up or fails. */
export async function recentTrack(): Promise<Track | null> {
  const config = lastfmConfig();
  if (!config) return null;
  return cached<Track | null>({
    key: 'lastfm:recent',
    maxAgeMs: MAX_AGE_MS,
    fetcher: () => fetchRecent(config.apiKey, config.user),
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
