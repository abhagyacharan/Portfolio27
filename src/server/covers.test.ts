import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, beforeEach, afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

import { getCover, resetCoversForTests } from './covers';
import { resetEnvForTests } from './env';

const R = '8513347a-e591-42b3-bf79-da6a1b96dc4a';
let dir: string;

function image(type = 'image/jpeg', bytes = [1, 2, 3]): Response {
  return new Response(new Uint8Array(bytes), { status: 200, headers: { 'content-type': type } });
}

beforeAll(() => {
  dir = mkdtempSync(path.join(tmpdir(), 'portfolio-covers-'));
  vi.stubEnv('DATA_DIR', dir);
  resetEnvForTests();
});

afterAll(() => {
  vi.unstubAllEnvs();
  resetEnvForTests();
  rmSync(dir, { recursive: true, force: true });
});

beforeEach(() => {
  rmSync(path.join(dir, 'covers'), { recursive: true, force: true });
  resetCoversForTests();
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('getCover', () => {
  it('refuses anything that is not a MusicBrainz id, without fetching', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch');
    expect(await getCover('../../etc/passwd')).toBeNull();
    expect(await getCover(R.toUpperCase())).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('fetches the 500px front cover once, saves it, and serves it from disk after', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(image());
    const first = await getCover(R);
    expect(first?.type).toBe('image/jpeg');
    expect([...first!.bytes]).toEqual([1, 2, 3]);
    expect(String(fetchMock.mock.calls[0]![0])).toBe(
      `https://coverartarchive.org/release/${R}/front-500`,
    );
    expect(existsSync(path.join(dir, 'covers', `${R}.jpg`))).toBe(true);
    const again = await getCover(R);
    expect([...again!.bytes]).toEqual([1, 2, 3]);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('remembers a release without a cover for a while', async () => {
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(new Response(null, { status: 404 }));
    expect(await getCover(R, 1000)).toBeNull();
    expect(await getCover(R, 2000)).toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    // Asked again once the wait has passed.
    expect(await getCover(R, 1000 + 7 * 60 * 60_000)).toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('rejects responses that are not images', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(image('text/html'));
    expect(await getCover(R, 0)).toBeNull();
  });

  it('retries a failed download after five minutes, not hours', async () => {
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockRejectedValueOnce(new TypeError('network'))
      .mockResolvedValueOnce(image());
    expect(await getCover(R, 0)).toBeNull();
    expect(await getCover(R, 60_000)).toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(await getCover(R, 6 * 60_000)).not.toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
