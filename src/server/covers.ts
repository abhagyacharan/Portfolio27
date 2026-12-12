import 'server-only';
import { mkdir, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { isMbid } from '@/lib/live/cover';
import { dataDir } from './env';
import { describeError, HttpStatusError } from './swr';

/**
 * Album covers from the Cover Art Archive (ADR 0020), fetched once per release and kept on disk
 * under DATA_DIR/covers, so visitors only ever talk to this site. A release without a cover is
 * remembered for a while so it is not asked for again on every request.
 *
 * Two limits keep the disk small: only releases the site is showing are downloaded (the route
 * passes `isWanted`), and saved covers older than 15 days are deleted (checked at most once a day,
 * on a cover request). A cover still on the site is simply downloaded again.
 */

const UPSTREAM = 'https://coverartarchive.org/release';
/** 500px covers: sharp in the music grid, small enough (~50-100 KB) to keep many. */
const SIZE = 'front-500';
const MAX_BYTES = 2_000_000;
const TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
};
/** How long "this release has no cover" is believed, and how long after a failed download. */
const MISSING_TTL_MS = 6 * 60 * 60_000;
const FAILED_TTL_MS = 5 * 60_000;
/** The archive can take ~10 s to hand over an image; it is fetched once per release. */
const COVER_TIMEOUT_MS = 20_000;
/** Saved covers older than this are deleted. */
export const COVER_MAX_AGE_MS = 15 * 24 * 60 * 60_000;
/** How often the old-cover sweep may run. */
const PRUNE_EVERY_MS = 24 * 60 * 60_000;
/** The "no cover" memory is cleared past this size (it only holds releases the site showed). */
const MAX_SKIPPED = 500;

export type Cover = { bytes: Uint8Array; type: string };

/** Release → until when not to ask again. */
const skipUntil = new Map<string, number>();
const inflight = new Map<string, Promise<Cover | null>>();
let lastPrune: number | undefined;

function coversDir(): string {
  return path.join(dataDir(), 'covers');
}

async function readSaved(release: string): Promise<Cover | null> {
  let names: string[];
  try {
    names = await readdir(coversDir());
  } catch {
    return null;
  }
  for (const [type, ext] of Object.entries(TYPES)) {
    const name = `${release}.${ext}`;
    if (names.includes(name)) {
      try {
        return { bytes: await readFile(path.join(coversDir(), name)), type };
      } catch {
        return null;
      }
    }
  }
  return null;
}

async function fetchCover(release: string): Promise<Cover | null> {
  const response = await fetch(`${UPSTREAM}/${release}/${SIZE}`, {
    signal: AbortSignal.timeout(COVER_TIMEOUT_MS),
    headers: { 'User-Agent': 'portfolio27' },
  });
  if (response.status === 404) return null;
  if (!response.ok) throw new HttpStatusError(response.status);
  const type = (response.headers.get('content-type') ?? '').split(';')[0]!.trim();
  const ext = TYPES[type];
  if (!ext) return null;
  const bytes = new Uint8Array(await response.arrayBuffer());
  if (bytes.byteLength === 0 || bytes.byteLength > MAX_BYTES) return null;
  try {
    await mkdir(coversDir(), { recursive: true });
    await writeFile(path.join(coversDir(), `${release}.${ext}`), bytes);
  } catch (error) {
    // Serving it still works; it is just fetched again next time.
    console.error(`[live] cover: could not save (${describeError(error)})`);
  }
  return { bytes, type };
}

/** Deletes saved covers last written more than COVER_MAX_AGE_MS ago. Returns how many. */
export async function pruneCovers(now: number = Date.now()): Promise<number> {
  let names: string[];
  try {
    names = await readdir(coversDir());
  } catch {
    return 0;
  }
  let removed = 0;
  for (const name of names) {
    const file = path.join(coversDir(), name);
    try {
      const info = await stat(file);
      if (info.isFile() && now - info.mtimeMs > COVER_MAX_AGE_MS) {
        await rm(file, { force: true });
        removed += 1;
      }
    } catch {
      // Gone already, or unreadable: leave it for the next sweep.
    }
  }
  return removed;
}

function pruneNow(now: number): void {
  if (lastPrune !== undefined && now - lastPrune < PRUNE_EVERY_MS) return;
  lastPrune = now;
  void pruneCovers(now).catch(() => {});
}

/**
 * The front cover of a MusicBrainz release, or null (bad id, none, upstream down, or not wanted).
 * A cover already on disk is served; a new one is downloaded only when `isWanted` says the site
 * is showing that release, so a visitor cannot make the server fetch and keep arbitrary covers.
 */
export async function getCover(
  release: string,
  now: number = Date.now(),
  isWanted: (release: string) => boolean | Promise<boolean> = () => true,
): Promise<Cover | null> {
  if (!isMbid(release)) return null;
  pruneNow(now);
  const saved = await readSaved(release);
  if (saved) return saved;
  const until = skipUntil.get(release);
  if (until !== undefined && now < until) return null;
  if (!(await isWanted(release))) return null;
  if (skipUntil.size >= MAX_SKIPPED) skipUntil.clear();

  let pending = inflight.get(release);
  if (!pending) {
    pending = fetchCover(release)
      .then((cover) => {
        // None (404) or not an image: believe it for a while.
        if (!cover) skipUntil.set(release, now + MISSING_TTL_MS);
        return cover;
      })
      .catch((error: unknown) => {
        // A timeout or outage: try again soon.
        console.error(`[live] cover: fetch failed (${describeError(error)})`);
        skipUntil.set(release, now + FAILED_TTL_MS);
        return null;
      })
      .finally(() => inflight.delete(release));
    inflight.set(release, pending);
  }
  return pending;
}

/** Starts fetching covers in the background (e.g. as soon as the album list is known). */
export function warmCovers(paths: readonly (string | undefined)[]): void {
  for (const src of paths) {
    const release = src?.startsWith('/api/cover/') ? src.slice('/api/cover/'.length) : undefined;
    if (release) void getCover(release);
  }
}

/** Tests only. */
export function resetCoversForTests(): void {
  skipUntil.clear();
  inflight.clear();
  lastPrune = undefined;
}
