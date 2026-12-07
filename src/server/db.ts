import 'server-only';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { dataDir } from './env';

/**
 * The one SQLite file for live data (ADR 0004): the cache of outside API results and the
 * rotating Strava token. Everything in it can be rebuilt, so the migrations stay tiny.
 */

export const DB_FILE_NAME = 'portfolio.db';

/** Migration n moves the file from user_version n to n + 1. Only ever append. */
const MIGRATIONS: readonly string[] = [
  `CREATE TABLE cache (
     key TEXT PRIMARY KEY,
     value TEXT NOT NULL,
     fetched_at INTEGER NOT NULL
   );
   CREATE TABLE strava_token (
     id INTEGER PRIMARY KEY CHECK (id = 1),
     refresh_token TEXT NOT NULL,
     access_token TEXT,
     expires_at INTEGER
   );`,
];

function migrate(db: DatabaseSync): void {
  const row = db.prepare('PRAGMA user_version').get();
  const version = Number(row?.user_version ?? 0);
  for (let next = version; next < MIGRATIONS.length; next++) {
    db.exec('BEGIN IMMEDIATE');
    try {
      db.exec(MIGRATIONS[next]!);
      // PRAGMA takes no bound parameters; `next` is a loop integer, not input.
      db.exec(`PRAGMA user_version = ${next + 1}`);
      db.exec('COMMIT');
    } catch (error) {
      db.exec('ROLLBACK');
      throw error;
    }
  }
}

/** Opens (and creates, with its folder) a database file and brings it up to date. */
export function openDb(file: string): DatabaseSync {
  if (file !== ':memory:') mkdirSync(path.dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec('PRAGMA busy_timeout = 2000');
  db.exec('PRAGMA journal_mode = WAL');
  migrate(db);
  return db;
}

let defaultDb: DatabaseSync | undefined;

/** The app's database at DATA_DIR/portfolio.db, opened on first use. */
export function getDb(): DatabaseSync {
  defaultDb ??= openDb(path.join(dataDir(), DB_FILE_NAME));
  return defaultDb;
}

/** Closes the default database (tests, so temp folders can be removed). */
export function closeDb(): void {
  defaultDb?.close();
  defaultDb = undefined;
}

export type CacheEntry<T> = { value: T; fetchedAt: number };

/** A cached value and when it was fetched (ms since epoch), or null if missing or unreadable. */
export function readCache<T>(key: string, db: DatabaseSync = getDb()): CacheEntry<T> | null {
  const row = db.prepare('SELECT value, fetched_at FROM cache WHERE key = ?').get(key);
  if (!row || typeof row.value !== 'string') return null;
  try {
    return { value: JSON.parse(row.value) as T, fetchedAt: Number(row.fetched_at) };
  } catch {
    return null;
  }
}

/** Stores a JSON-serialisable value under a key, replacing any older one. */
export function writeCache(
  key: string,
  value: unknown,
  fetchedAt: number = Date.now(),
  db: DatabaseSync = getDb(),
): void {
  const json = JSON.stringify(value);
  if (json === undefined) throw new TypeError('writeCache: value is not JSON-serialisable');
  db.prepare(
    `INSERT INTO cache (key, value, fetched_at) VALUES (?, ?, ?)
     ON CONFLICT (key) DO UPDATE SET value = excluded.value, fetched_at = excluded.fetched_at`,
  ).run(key, json, fetchedAt);
}

export type StravaToken = {
  refreshToken: string;
  accessToken: string | null;
  /** When the access token expires, in seconds since epoch (Strava's unit). */
  expiresAt: number | null;
};

export function readStravaToken(db: DatabaseSync = getDb()): StravaToken | null {
  const row = db
    .prepare('SELECT refresh_token, access_token, expires_at FROM strava_token WHERE id = 1')
    .get();
  if (!row || typeof row.refresh_token !== 'string') return null;
  return {
    refreshToken: row.refresh_token,
    accessToken: typeof row.access_token === 'string' ? row.access_token : null,
    expiresAt:
      row.expires_at === null || row.expires_at === undefined ? null : Number(row.expires_at),
  };
}

/** Saves the newest Strava token; it replaces the old one (Strava may rotate it on refresh). */
export function writeStravaToken(token: StravaToken, db: DatabaseSync = getDb()): void {
  db.prepare(
    `INSERT INTO strava_token (id, refresh_token, access_token, expires_at) VALUES (1, ?, ?, ?)
     ON CONFLICT (id) DO UPDATE SET
       refresh_token = excluded.refresh_token,
       access_token = excluded.access_token,
       expires_at = excluded.expires_at`,
  ).run(token.refreshToken, token.accessToken, token.expiresAt);
}
