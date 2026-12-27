import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
  type MockInstance,
} from 'vitest';

vi.mock('server-only', () => ({}));

import { closeDb, getDb, readCache, writeCache } from './db';
import { resetEnvForTests } from './env';
import { cached, describeError, HttpStatusError, resetSwrForTests } from './swr';

let dir: string;
let errors: MockInstance<typeof console.error>;
let warnings: MockInstance<typeof console.warn>;

/** Lets pending promise callbacks (background refreshes) run. */
const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

/** A promise you resolve or reject from the test. */
function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

beforeAll(() => {
  dir = mkdtempSync(path.join(tmpdir(), 'portfolio-swr-'));
  vi.stubEnv('DATA_DIR', dir);
  resetEnvForTests();
});

afterAll(() => {
  closeDb();
  vi.unstubAllEnvs();
  resetEnvForTests();
  rmSync(dir, { recursive: true, force: true });
});

beforeEach(() => {
  getDb().exec('DELETE FROM cache');
  resetSwrForTests();
  errors = vi.spyOn(console, 'error').mockImplementation(() => {});
  warnings = vi.spyOn(console, 'warn').mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.stubEnv('DATA_DIR', dir);
});

describe('cached', () => {
  it('returns a fresh value without fetching', async () => {
    writeCache('k', 'cached', Date.now());
    const fetcher = vi.fn(async () => 'new');
    expect(await cached({ key: 'k', maxAgeMs: 60_000, fetcher, fallback: 'fb' })).toBe('cached');
    await flush();
    expect(fetcher).not.toHaveBeenCalled();
  });

  it('returns a stale value at once and refreshes it once, even with concurrent calls', async () => {
    writeCache('k', 'old', Date.now() - 120_000);
    const pending = deferred<string>();
    const fetcher = vi.fn(() => pending.promise);
    const options = { key: 'k', maxAgeMs: 60_000, fetcher, fallback: 'fb' };

    const results = await Promise.all([cached(options), cached(options), cached(options)]);
    expect(results).toEqual(['old', 'old', 'old']);
    expect(fetcher).toHaveBeenCalledTimes(1);

    pending.resolve('new');
    await flush();
    expect(readCache('k')?.value).toBe('new');
    expect(await cached(options)).toBe('new');
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it('awaits the first fetch when nothing is cached, and stores it', async () => {
    const fetcher = vi.fn(async () => ({ n: 1 }));
    const value = await cached({ key: 'k', maxAgeMs: 60_000, fetcher, fallback: { n: 0 } });
    expect(value).toEqual({ n: 1 });
    expect(readCache('k')?.value).toEqual({ n: 1 });
  });

  it('shares one first fetch between concurrent callers', async () => {
    const pending = deferred<string>();
    const fetcher = vi.fn(() => pending.promise);
    const options = { key: 'k', maxAgeMs: 60_000, fetcher, fallback: 'fb' };
    const calls = [cached(options), cached(options)];
    pending.resolve('new');
    expect(await Promise.all(calls)).toEqual(['new', 'new']);
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it('falls back when the first fetch fails, logging only the key and status', async () => {
    const fetcher = vi.fn(async () => {
      const error = new HttpStatusError(429);
      error.message = 'https://api.example.com/?api_key=SECRET body: {"token":"SECRET"}';
      throw error;
    });
    expect(await cached({ key: 'music:track', maxAgeMs: 1, fetcher, fallback: 'fb' })).toBe('fb');
    expect(readCache('music:track')).toBeNull();
    expect(errors).toHaveBeenCalledTimes(1);
    const line = String(errors.mock.calls[0]![0]);
    expect(line).toBe('[live] music:track: refresh failed (status 429)');
    expect(line).not.toContain('SECRET');
  });

  it('keeps the stale value when its refresh fails', async () => {
    writeCache('k', 'old', 1);
    const fetcher = vi.fn(async () => {
      throw new TypeError('fetch failed for https://x?token=SECRET');
    });
    expect(await cached({ key: 'k', maxAgeMs: 1, fetcher, fallback: 'fb' })).toBe('old');
    await flush();
    expect(readCache('k')?.value).toBe('old');
    expect(String(errors.mock.calls[0]![0])).toBe('[live] k: refresh failed (TypeError)');
    // The failed flight is cleared, so a request after the pause (1 ms here) may try again.
    await new Promise((resolve) => setTimeout(resolve, 5));
    await cached({ key: 'k', maxAgeMs: 1, fetcher, fallback: 'fb' });
    expect(fetcher).toHaveBeenCalledTimes(2);
  });

  it('falls back after the timeout, and the slow fetch still fills the cache', async () => {
    vi.useFakeTimers();
    const pending = deferred<string>();
    const fetcher = vi.fn(() => pending.promise);
    const call = cached({ key: 'k', maxAgeMs: 60_000, fetcher, fallback: 'fb', timeoutMs: 3000 });
    await vi.advanceTimersByTimeAsync(3000);
    expect(await call).toBe('fb');
    expect(warnings).toHaveBeenCalledTimes(1);

    pending.resolve('late');
    await vi.advanceTimersByTimeAsync(0);
    expect(readCache('k')?.value).toBe('late');
    expect(await cached({ key: 'k', maxAgeMs: 60_000, fetcher, fallback: 'fb' })).toBe('late');
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it('rests a failing source before trying it again', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    try {
      const fetcher = vi.fn(async () => {
        throw new HttpStatusError(429);
      });
      const options = { key: 'test:backoff', maxAgeMs: 60 * 60_000, fetcher, fallback: 'fb' };
      expect(await cached(options)).toBe('fb');
      expect(await cached(options)).toBe('fb');
      expect(fetcher).toHaveBeenCalledTimes(1);
      // Five minutes later (less than maxAge) it tries again.
      vi.setSystemTime(Date.now() + 5 * 60_000 + 1);
      fetcher.mockResolvedValueOnce('fresh' as never);
      expect(await cached(options)).toBe('fresh');
      expect(fetcher).toHaveBeenCalledTimes(2);
    } finally {
      vi.useRealTimers();
    }
  });

  it('returns the fallback during next build without fetching or touching the database', async () => {
    vi.stubEnv('NEXT_PHASE', 'phase-production-build');
    writeCache('k', 'cached', Date.now());
    const prepare = vi.spyOn(getDb(), 'prepare');
    const fetcher = vi.fn(async () => 'new');
    expect(await cached({ key: 'k', maxAgeMs: 60_000, fetcher, fallback: 'fb' })).toBe('fb');
    expect(fetcher).not.toHaveBeenCalled();
    expect(prepare).not.toHaveBeenCalled();
  });

  it('still fetches when the cache cannot be read', async () => {
    vi.spyOn(getDb(), 'prepare').mockImplementation(() => {
      throw Object.assign(new Error('disk I/O error at /secret/path'), { name: 'SqliteError' });
    });
    const fetcher = vi.fn(async () => 'new');
    expect(await cached({ key: 'k', maxAgeMs: 60_000, fetcher, fallback: 'fb' })).toBe('new');
    const lines = errors.mock.calls.map((call) => String(call[0]));
    expect(lines).toEqual([
      '[live] k: cache read failed (SqliteError)',
      '[live] k: cache write failed (SqliteError)',
    ]);
  });
});

describe('describeError', () => {
  it('prefers a status, then the name, never the message', () => {
    expect(describeError(new HttpStatusError(503))).toBe('status 503');
    expect(describeError(new RangeError('secret'))).toBe('RangeError');
    expect(describeError('secret string')).toBe('unknown error');
    expect(describeError(null)).toBe('unknown error');
  });
});
