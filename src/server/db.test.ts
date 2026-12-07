import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import type { DatabaseSync } from 'node:sqlite';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

import {
  closeDb,
  DB_FILE_NAME,
  getDb,
  openDb,
  readCache,
  readStravaToken,
  writeCache,
  writeStravaToken,
} from './db';
import { resetEnvForTests } from './env';

let dir: string;
let db: DatabaseSync | undefined;

beforeEach(() => {
  dir = mkdtempSync(path.join(tmpdir(), 'portfolio-db-'));
});

afterEach(() => {
  db?.close();
  db = undefined;
  closeDb();
  vi.unstubAllEnvs();
  resetEnvForTests();
  rmSync(dir, { recursive: true, force: true });
});

describe('openDb', () => {
  it('creates the folder and the file, and migrates', () => {
    const file = path.join(dir, 'nested', 'deeper', 'test.db');
    db = openDb(file);
    expect(existsSync(file)).toBe(true);
    const tables = db
      .prepare("SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name")
      .all()
      .map((row) => row.name);
    expect(tables).toEqual(['cache', 'strava_token']);
    expect(db.prepare('PRAGMA user_version').get()?.user_version).toBe(1);
  });

  it('reopens an existing file without migrating again and keeps the data', () => {
    const file = path.join(dir, 'test.db');
    db = openDb(file);
    writeCache('k', { a: 1 }, 1000, db);
    db.close();
    db = openDb(file);
    expect(readCache('k', db)).toEqual({ value: { a: 1 }, fetchedAt: 1000 });
  });
});

describe('cache', () => {
  beforeEach(() => {
    db = openDb(path.join(dir, 'test.db'));
  });

  it('returns null for a missing key', () => {
    expect(readCache('missing', db)).toBeNull();
  });

  it('round-trips JSON values and replaces older ones', () => {
    writeCache('github:commits', [{ repo: 'a/b' }], 1000, db);
    expect(readCache('github:commits', db)).toEqual({ value: [{ repo: 'a/b' }], fetchedAt: 1000 });
    writeCache('github:commits', [], 2000, db);
    expect(readCache('github:commits', db)).toEqual({ value: [], fetchedAt: 2000 });
  });

  it('stores null as a real value', () => {
    writeCache('music:track', null, 5, db);
    expect(readCache('music:track', db)).toEqual({ value: null, fetchedAt: 5 });
  });

  it('defaults fetchedAt to now', () => {
    const before = Date.now();
    writeCache('k', 1, undefined, db);
    const entry = readCache<number>('k', db);
    expect(entry?.fetchedAt).toBeGreaterThanOrEqual(before);
    expect(entry?.fetchedAt).toBeLessThanOrEqual(Date.now());
  });

  it('rejects values JSON cannot represent', () => {
    expect(() => writeCache('k', undefined, 1, db)).toThrow(TypeError);
  });

  it('treats a corrupt row as missing', () => {
    db!.prepare('INSERT INTO cache (key, value, fetched_at) VALUES (?, ?, ?)').run('bad', '{', 1);
    expect(readCache('bad', db)).toBeNull();
  });
});

describe('strava token', () => {
  beforeEach(() => {
    db = openDb(path.join(dir, 'test.db'));
  });

  it('is null until one is saved', () => {
    expect(readStravaToken(db)).toBeNull();
  });

  it('saves the newest token over the old one', () => {
    writeStravaToken({ refreshToken: 'r1', accessToken: 'a1', expiresAt: 100 }, db);
    writeStravaToken({ refreshToken: 'r2', accessToken: null, expiresAt: null }, db);
    expect(readStravaToken(db)).toEqual({ refreshToken: 'r2', accessToken: null, expiresAt: null });
    expect(db!.prepare('SELECT COUNT(*) AS n FROM strava_token').get()?.n).toBe(1);
  });
});

describe('default database', () => {
  it('lives at DATA_DIR/portfolio.db and is opened once', () => {
    const dataDir = path.join(dir, 'data');
    vi.stubEnv('DATA_DIR', dataDir);
    resetEnvForTests();
    const first = getDb();
    expect(getDb()).toBe(first);
    expect(existsSync(path.join(dataDir, DB_FILE_NAME))).toBe(true);
    writeCache('k', 'v', 1);
    expect(readCache('k')).toEqual({ value: 'v', fetchedAt: 1 });
  });
});
