import 'server-only';
import { readCache, writeCache, type CacheEntry } from './db';

/**
 * Stale-while-revalidate over the SQLite cache (ADR 0005): no cron, refresh on request.
 *
 * - fresh cache: return it;
 * - stale cache: return it and start one background refresh (single-flight per key);
 * - nothing cached: wait for the first fetch up to `timeoutMs`, else return the fallback
 *   (the fetch keeps going and fills the cache for the next visitor);
 * - during `next build`: return the fallback without touching the network or the database.
 *
 * Failures are logged as one line with the key and the error's name or HTTP status only:
 * never messages, URLs, tokens or response bodies.
 */

export type CachedOptions<T> = {
  /** Cache key, also used in log lines (e.g. `github:commits`). Not secret. */
  key: string;
  /** How long a cached value counts as fresh. */
  maxAgeMs: number;
  /** Fetches a fresh, JSON-serialisable value. Throw on failure (see HttpStatusError). */
  fetcher: () => Promise<T>;
  /** Returned when there is nothing usable (build, first fetch failed or too slow). */
  fallback: T;
  /** How long the first fetch may block a request when nothing is cached. */
  timeoutMs?: number;
};

/** Throw this from a fetcher for a non-OK response, so the log can show the status safely. */
export class HttpStatusError extends Error {
  readonly status: number;
  constructor(status: number) {
    super(`HTTP ${status}`);
    this.name = 'HttpStatusError';
    this.status = status;
  }
}

const FAILED = Symbol('failed');
const TIMED_OUT = Symbol('timed out');
type Outcome<T> = T | typeof FAILED;

const inflight = new Map<string, Promise<Outcome<unknown>>>();

/** A short, secret-free description: the HTTP status if there is one, else the error's name. */
export function describeError(error: unknown): string {
  if (error && typeof error === 'object') {
    const status = (error as { status?: unknown }).status;
    if (typeof status === 'number') return `status ${status}`;
    const name = (error as { name?: unknown }).name;
    if (typeof name === 'string' && name) return name;
  }
  return 'unknown error';
}

function logFailure(key: string, what: string, error: unknown): void {
  console.error(`[live] ${key}: ${what} (${describeError(error)})`);
}

function isBuildPhase(): boolean {
  return process.env.NEXT_PHASE === 'phase-production-build';
}

function safeRead<T>(key: string): CacheEntry<T> | null {
  try {
    return readCache<T>(key);
  } catch (error) {
    logFailure(key, 'cache read failed', error);
    return null;
  }
}

/** Runs the fetcher once per key at a time and stores the result. Never rejects. */
function refresh<T>(key: string, fetcher: () => Promise<T>): Promise<Outcome<T>> {
  const running = inflight.get(key);
  if (running) return running as Promise<Outcome<T>>;

  const run = (async (): Promise<Outcome<T>> => {
    let value: T;
    try {
      value = await fetcher();
    } catch (error) {
      logFailure(key, 'refresh failed', error);
      return FAILED;
    }
    try {
      writeCache(key, value);
    } catch (error) {
      logFailure(key, 'cache write failed', error);
    }
    return value;
  })().finally(() => {
    inflight.delete(key);
  });

  inflight.set(key, run);
  return run;
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T | typeof TIMED_OUT> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<typeof TIMED_OUT>((resolve) => {
    timer = setTimeout(() => resolve(TIMED_OUT), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

export async function cached<T>({
  key,
  maxAgeMs,
  fetcher,
  fallback,
  timeoutMs = 3000,
}: CachedOptions<T>): Promise<T> {
  if (isBuildPhase()) return fallback;

  const entry = safeRead<T>(key);
  if (entry) {
    if (Date.now() - entry.fetchedAt >= maxAgeMs) void refresh(key, fetcher);
    return entry.value;
  }

  const outcome = await withTimeout(refresh(key, fetcher), timeoutMs);
  if (outcome === TIMED_OUT) {
    console.warn(`[live] ${key}: first fetch took over ${timeoutMs} ms; using the fallback`);
    return fallback;
  }
  return outcome === FAILED ? fallback : outcome;
}

/** Forget in-flight refreshes (tests only). */
export function resetSwrForTests(): void {
  inflight.clear();
}
