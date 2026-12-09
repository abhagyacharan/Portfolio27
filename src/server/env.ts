import 'server-only';
import { z } from 'zod';

/**
 * Optional live-data settings, read from the environment once and validated with Zod.
 * A missing or invalid variable means "that source is not set up", never a crash.
 * Values are never logged; a warning names the variable only.
 */

/** An optional string, trimmed; empty or whitespace-only counts as "not set". */
const optional = (schema: z.ZodString = z.string()) =>
  z.preprocess((value) => {
    if (typeof value !== 'string') return value;
    const trimmed = value.trim();
    return trimmed === '' ? undefined : trimmed;
  }, schema.optional());

const fields = {
  GITHUB_USER: optional(z.string().regex(/^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/)),
  GITHUB_TOKEN: optional(),
  STRAVA_CLIENT_ID: optional(z.string().regex(/^\d+$/)),
  STRAVA_CLIENT_SECRET: optional(),
  STRAVA_REFRESH_TOKEN: optional(),
  LISTENBRAINZ_USER: optional(),
  LISTENBRAINZ_TOKEN: optional(),
  DATA_DIR: optional(),
} as const;

type FieldName = keyof typeof fields;

export type LiveEnv = {
  [K in Exclude<FieldName, 'DATA_DIR'>]: string | undefined;
} & { DATA_DIR: string };

export const DEFAULT_DATA_DIR = './data';

/**
 * Validates each variable on its own, so one bad value only switches off its own source.
 * Pure apart from the warning; exported for tests.
 */
export function parseEnv(source: Record<string, string | undefined>): LiveEnv {
  const result: Partial<Record<FieldName, string | undefined>> = {};
  for (const name of Object.keys(fields) as FieldName[]) {
    const parsed = fields[name].safeParse(source[name]);
    if (parsed.success) {
      result[name] = parsed.data;
    } else {
      // The name only: the value may be a secret.
      console.warn(`[env] ${name} is set but invalid; ignoring it`);
      result[name] = undefined;
    }
  }
  return { ...result, DATA_DIR: result.DATA_DIR ?? DEFAULT_DATA_DIR } as LiveEnv;
}

let current: LiveEnv | undefined;

/** The validated environment, read on first use and then kept. */
export function env(): LiveEnv {
  current ??= parseEnv(process.env);
  return current;
}

/** Forget the cached environment (tests only). */
export function resetEnvForTests(): void {
  current = undefined;
}

export type GithubConfig = { user: string; token: string | null };
export type StravaConfig = { clientId: string; clientSecret: string; refreshToken: string };
/** `token` (optional) only lets the site look up which album a playing song is on. */
export type ListenbrainzConfig = { user: string; token?: string };

/** GitHub needs only the user; the token just raises the rate limit. */
export function githubConfig(e: LiveEnv = env()): GithubConfig | null {
  if (!e.GITHUB_USER) return null;
  return { user: e.GITHUB_USER, token: e.GITHUB_TOKEN ?? null };
}

/**
 * Strava needs the app's id and secret plus the first refresh token (the seed; newer tokens
 * are kept in SQLite by the Strava source).
 */
export function stravaConfig(e: LiveEnv = env()): StravaConfig | null {
  if (!e.STRAVA_CLIENT_ID || !e.STRAVA_CLIENT_SECRET || !e.STRAVA_REFRESH_TOKEN) return null;
  return {
    clientId: e.STRAVA_CLIENT_ID,
    clientSecret: e.STRAVA_CLIENT_SECRET,
    refreshToken: e.STRAVA_REFRESH_TOKEN,
  };
}

/**
 * ListenBrainz needs only the username: listens are public, read without a key. The token is
 * optional: with it, a playing song's album (and cover) is looked up straight away.
 */
export function listenbrainzConfig(e: LiveEnv = env()): ListenbrainzConfig | null {
  if (!e.LISTENBRAINZ_USER) return null;
  return e.LISTENBRAINZ_TOKEN
    ? { user: e.LISTENBRAINZ_USER, token: e.LISTENBRAINZ_TOKEN }
    : { user: e.LISTENBRAINZ_USER };
}

/** Where the SQLite file lives (`./data` by default, `/app/data` in Docker). */
export function dataDir(e: LiveEnv = env()): string {
  return e.DATA_DIR;
}
