import 'server-only';
import { z } from 'zod';
import type { Track } from '@/lib/live';
import { listenLink } from '@/lib/live/listen-link';
import { coverPath, rankAlbums, sameName, type PlayedRelease } from '@/lib/live/cover';
import type { MusicEntry } from '@/content';
import { warmCovers } from './covers';
import { listenbrainzConfig } from './env';
import { cached, HttpStatusError, FETCH_TIMEOUT_MS } from './swr';

/**
 * The record player's track from ListenBrainz (ADR 0019): what is playing now, else the last
 * listen. Public data read by username, no key. YouTube Music reaches ListenBrainz through a
 * scrobbler (Web Scrobbler on desktop, Pano Scrobbler on Android).
 *
 * Covers (ADR 0020): ListenBrainz matches past listens to MusicBrainz releases; a matched listen
 * names the release that has cover art. The top albums come from ListenBrainz's monthly stats,
 * else from the last 100 plays. A playing song is not matched yet, so its cover comes from an
 * earlier play of the same song or album, else (with a token) from ListenBrainz's lookup.
 */

const ROOT = 'https://api.listenbrainz.org/1';
// Short: the now-playing line polls every 15 s (LiveTrack), and a song lasts a few minutes.
const MAX_AGE_MS = 10_000;
/** The recent plays behind the album ranking and cover matching. */
const PLAYS_MAX_AGE_MS = 10 * 60_000;
const PLAYS_COUNT = 100;
/** ListenBrainz recomputes stats about daily; the play ranking changes as you listen. */
const ALBUMS_MAX_AGE_MS = 60 * 60_000;
/** Two rows of four on /music. */
export const ALBUM_COUNT = 8;
/** A song's album does not change: look each one up once a week at most. */
const LOOKUP_MAX_AGE_MS = 7 * 24 * 60 * 60_000;

const mbidMappingSchema = z
  .object({
    caa_id: z.number().nullable().optional(),
    caa_release_mbid: z.string().nullable().optional(),
  })
  .partial();

const listenSchema = z.object({
  listened_at: z.number().optional(),
  playing_now: z.boolean().optional(),
  track_metadata: z.object({
    artist_name: z.string().min(1),
    track_name: z.string().min(1),
    release_name: z.string().nullable().optional(),
    additional_info: z
      .object({
        // Web Scrobbler sends the page the track played on: a song link, or only YouTube Music's
        // root (then the Listen link searches for the song, see listenLink).
        origin_url: z.string().optional(),
      })
      .partial()
      .optional(),
    mbid_mapping: mbidMappingSchema.nullable().optional(),
  }),
});

const responseSchema = z.object({
  payload: z.object({ listens: z.array(listenSchema) }),
});

type Listen = z.infer<typeof listenSchema>;

function httpsUrl(value: string | undefined): string | undefined {
  if (!value) return undefined;
  try {
    return new URL(value).protocol === 'https:' ? value : undefined;
  } catch {
    return undefined;
  }
}

/** The release with cover art a matched listen points to, if any. */
function coverRelease(listen: Listen): string | undefined {
  const mapping = listen.track_metadata.mbid_mapping;
  if (!mapping?.caa_id || !mapping.caa_release_mbid) return undefined;
  return mapping.caa_release_mbid;
}

function listens(body: unknown): Listen[] {
  const parsed = responseSchema.safeParse(body);
  return parsed.success ? parsed.data.payload.listens : [];
}

/**
 * Turns a ListenBrainz `playing-now` or `listens` body into a Track, or null when it is empty or
 * not the shape we expect. A listen that is not playing must carry its time.
 */
export function parseListen(body: unknown, nowPlaying: boolean): Track | null {
  const first = listens(body)[0];
  if (!first) return null;
  const meta = first.track_metadata;
  const track: Track = { title: meta.track_name, artist: meta.artist_name, nowPlaying };
  const url = listenLink(meta.additional_info?.origin_url, meta.track_name, meta.artist_name);
  if (url) track.url = url;
  const cover = coverPath(coverRelease(first));
  if (cover) track.cover = cover;
  if (!nowPlaying) {
    const seconds = first.listened_at;
    if (seconds === undefined || !Number.isFinite(seconds)) return null;
    const played = new Date(seconds * 1000);
    if (Number.isNaN(played.getTime())) return null;
    track.playedAt = played.toISOString();
  }
  return track;
}

/** One past play: what cover matching and the album ranking need. */
export type Play = PlayedRelease & { title: string };

/** The plays in a `listens` body, newest first (album name empty when the scrobbler sent none). */
export function parsePlays(body: unknown): Play[] {
  return listens(body).map((listen) => {
    const meta = listen.track_metadata;
    const play: Play = {
      title: meta.track_name,
      artist: meta.artist_name,
      release: meta.release_name ?? '',
    };
    const release = coverRelease(listen);
    if (release) play.coverRelease = release;
    return play;
  });
}

/**
 * A cover for a song from earlier plays: the same song first, else the same album by the same
 * artist. Undefined when none of them was matched to a release with art.
 */
export function coverFromPlays(
  song: { title: string; artist: string; release?: string },
  plays: readonly Play[],
): string | undefined {
  const withCover = plays.filter((play) => play.coverRelease);
  const same = withCover.find(
    (play) => sameName(play.title, song.title) && sameName(play.artist, song.artist),
  );
  const album =
    same ??
    withCover.find(
      (play) => sameName(play.release, song.release) && sameName(play.artist, song.artist),
    );
  return coverPath(album?.coverRelease);
}

const statsSchema = z.object({
  payload: z.object({
    release_groups: z.array(
      z.object({
        release_group_name: z.string().min(1),
        artist_name: z.string().min(1),
        caa_id: z.number().nullable().optional(),
        caa_release_mbid: z.string().nullable().optional(),
      }),
    ),
  }),
});

/** Albums with a cover from a monthly `release-groups` stats body, in its order. */
export function parseTopAlbums(body: unknown): MusicEntry[] {
  const parsed = statsSchema.safeParse(body);
  if (!parsed.success) return [];
  return parsed.data.payload.release_groups.flatMap((group): MusicEntry[] => {
    const cover = group.caa_id ? coverPath(group.caa_release_mbid) : undefined;
    return cover
      ? [{ title: group.release_group_name, artist: group.artist_name, kind: 'album', cover }]
      : [];
  });
}

const lookupSchema = z.object({
  release_mbid: z.string().nullable().optional(),
  caa_release_mbid: z.string().nullable().optional(),
});

/** A lookup body's cover (prefers the release ListenBrainz says has art), or undefined. */
export function parseLookup(body: unknown): string | undefined {
  const parsed = lookupSchema.safeParse(body);
  if (!parsed.success) return undefined;
  return coverPath(parsed.data.caa_release_mbid) ?? coverPath(parsed.data.release_mbid);
}

/** GETs JSON; null for 204 (no content: e.g. stats not computed yet). */
async function getJson(url: string, token?: string): Promise<unknown> {
  const headers: Record<string, string> = { 'User-Agent': 'portfolio27' };
  if (token) headers.Authorization = `Token ${token}`;
  const response = await fetch(url, { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS), headers });
  if (response.status === 204) return null;
  if (!response.ok) throw new HttpStatusError(response.status);
  return response.json();
}

function userBase(user: string): string {
  return `${ROOT}/user/${encodeURIComponent(user)}`;
}

/** The last 100 plays (cached ten minutes); empty when failing. */
async function recentPlays(user: string): Promise<Play[]> {
  return cached<Play[]>({
    key: 'listenbrainz:plays',
    maxAgeMs: PLAYS_MAX_AGE_MS,
    fetcher: async () =>
      parsePlays(await getJson(`${userBase(user)}/listens?count=${PLAYS_COUNT}`)),
    fallback: [],
    timeoutMs: 3000,
  });
}

/** Asks ListenBrainz which release a song is on (needs the token); cached per song. */
async function lookupCover(
  song: { title: string; artist: string; release?: string },
  token: string,
): Promise<string | undefined> {
  const params = new URLSearchParams({ artist_name: song.artist, recording_name: song.title });
  if (song.release) params.set('release_name', song.release);
  const value = await cached<string | null>({
    // Song names are public listening data, not secrets; the token is never part of the key.
    key: `listenbrainz:lookup:${song.artist}|${song.title}`.slice(0, 200),
    maxAgeMs: LOOKUP_MAX_AGE_MS,
    fetcher: async () =>
      parseLookup(await getJson(`${ROOT}/metadata/lookup/?${params.toString()}`, token)) ?? null,
    fallback: null,
    timeoutMs: 3000,
  });
  return value ?? undefined;
}

async function fetchRecent(user: string, token?: string): Promise<Track | null> {
  const base = userBase(user);
  const playingBody = await getJson(`${base}/playing-now`);
  const playing = parseListen(playingBody, true);
  if (!playing) return parseListen(await getJson(`${base}/listens?count=1`), false);
  if (playing.cover) return playing;

  const release = listens(playingBody)[0]?.track_metadata.release_name ?? undefined;
  const song = release
    ? { title: playing.title, artist: playing.artist, release }
    : { title: playing.title, artist: playing.artist };
  const cover =
    coverFromPlays(song, await recentPlays(user)) ??
    (token ? await lookupCover(song, token) : undefined);
  if (cover) {
    playing.cover = cover;
    warmCovers([cover]);
  }
  return playing;
}

/** The current or last played track, or null when ListenBrainz is not set up or fails. */
export async function recentTrack(): Promise<Track | null> {
  const config = listenbrainzConfig();
  if (!config) return null;
  return cached<Track | null>({
    key: 'listenbrainz:recent',
    maxAgeMs: MAX_AGE_MS,
    fetcher: () => fetchRecent(config.user, config.token),
    fallback: null,
  });
}

async function fetchAlbums(user: string): Promise<MusicEntry[]> {
  const stats = parseTopAlbums(
    await getJson(`${userBase(user)}/stats/release-groups?range=month&count=25`).catch(() => null),
  );
  const albums =
    stats.length >= 3
      ? stats.slice(0, ALBUM_COUNT)
      : rankAlbums(
          parsePlays(await getJson(`${userBase(user)}/listens?count=${PLAYS_COUNT}`)),
          ALBUM_COUNT,
        ).map((album) => ({ ...album, kind: 'album' as const }));
  // Fetch the images now, so the first visitor to see them does not wait on the archive.
  warmCovers(albums.map((album) => album.cover));
  return albums;
}

/**
 * The albums on repeat, with covers: this month's most played (ListenBrainz stats), else the
 * most played in the last 100 plays. Empty when not set up, failing or nothing has a cover;
 * callers then show the hand-written list.
 */
export async function topAlbums(): Promise<MusicEntry[]> {
  const config = listenbrainzConfig();
  if (!config) return [];
  return cached<MusicEntry[]>({
    key: 'listenbrainz:albums',
    maxAgeMs: ALBUMS_MAX_AGE_MS,
    fetcher: () => fetchAlbums(config.user),
    fallback: [],
  });
}

/**
 * The releases whose covers the site is showing now: the live track's and the albums on repeat.
 * The cover route downloads only these (both lists come from the cache, so this is cheap).
 */
export async function coverReleasesOnSite(): Promise<Set<string>> {
  const [track, albums] = await Promise.all([recentTrack(), topAlbums()]);
  const releases = new Set<string>();
  for (const src of [track?.cover, ...albums.map((album) => album.cover)]) {
    if (src?.startsWith('/api/cover/')) releases.add(src.slice('/api/cover/'.length));
  }
  return releases;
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
  if (first.cover) track.cover = first.cover;
  return track;
}
