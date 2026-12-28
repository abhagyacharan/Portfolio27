import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

import { closeDb } from './db';
import { resetEnvForTests } from './env';
import { contributions, latestCommits } from './github';
import { resetSwrForTests } from './swr';

const dirs: string[] = [];
const SHA = (n: number) => String(n).padStart(40, 'a');

function push(
  n: number,
  extra: Record<string, unknown> = {},
  payload: Record<string, unknown> = {},
  repo = 'me/site',
) {
  return {
    type: 'PushEvent',
    public: true,
    created_at: `2026-12-0${Math.min(n, 9)}T10:00:00Z`,
    repo: { name: repo },
    payload: { head: SHA(n), ...payload },
    ...extra,
  };
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

const fetchMock = vi.fn();

function setup(env: Record<string, string> = { GITHUB_USER: 'me' }) {
  const dir = mkdtempSync(path.join(tmpdir(), 'portfolio-github-'));
  dirs.push(dir);
  vi.stubEnv('DATA_DIR', dir);
  vi.stubEnv('GITHUB_USER', '');
  vi.stubEnv('GITHUB_TOKEN', '');
  for (const [k, v] of Object.entries(env)) vi.stubEnv(k, v);
  resetEnvForTests();
}

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  closeDb();
  resetSwrForTests();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  resetEnvForTests();
});

afterAll(() => {
  for (const dir of dirs) rmSync(dir, { recursive: true, force: true });
});

const commitsOf = (n: number, prefix: string, base: number) => ({
  commits: Array.from({ length: n }, (_, i) => ({ sha: SHA(base + i), message: `${prefix}${i}` })),
});

describe('latestCommits', () => {
  it('returns [] and does not fetch when not configured', async () => {
    setup({});
    expect(await latestCommits()).toEqual([]);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('uses the commits in the payload, newest first, first line only', async () => {
    setup();
    fetchMock.mockResolvedValue(
      json([
        push(
          2,
          {},
          {
            commits: [
              { sha: SHA(20), message: 'older\n\nbody' },
              { sha: SHA(21), message: 'feat: newer\n\nbody' },
            ],
          },
        ),
      ]),
    );
    const commits = await latestCommits();
    expect(commits).toEqual([
      {
        repo: 'me/site',
        message: 'feat: newer',
        url: `https://github.com/me/site/commit/${SHA(21)}`,
        at: '2026-12-02T10:00:00.000Z',
      },
      expect.objectContaining({
        message: 'older',
        url: `https://github.com/me/site/commit/${SHA(20)}`,
      }),
    ]);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toBe('https://api.github.com/users/me/events/public?per_page=100');
    // No `cache: 'no-store'` (it breaks page regeneration, ADR 0013); a time limit instead.
    expect(init.cache).toBeUndefined();
    expect(init.signal).toBeInstanceOf(AbortSignal);
    expect(init.headers).toMatchObject({
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'portfolio27',
    });
  });

  it('looks the message up with the head sha when the payload has no commits', async () => {
    setup();
    fetchMock.mockImplementation(async (url: string) =>
      url.includes('/events/public')
        ? json([push(3)])
        : json({ commit: { message: 'fix: from lookup\n\nmore' } }),
    );
    const commits = await latestCommits();
    expect(commits).toHaveLength(1);
    expect(commits[0]).toMatchObject({
      repo: 'me/site',
      message: 'fix: from lookup',
      url: `https://github.com/me/site/commit/${SHA(3)}`,
    });
    expect(fetchMock.mock.calls[1]![0]).toBe(
      `https://api.github.com/repos/me/site/commits/${SHA(3)}`,
    );
  });

  it('ignores private and non-push events and malformed entries', async () => {
    setup();
    fetchMock.mockResolvedValue(
      json([
        push(1, { public: false }, { commits: [{ sha: SHA(1), message: 'private' }] }),
        push(2, { type: 'WatchEvent' }, { commits: [{ sha: SHA(2), message: 'watch' }] }),
        { nonsense: true },
        null,
        push(4, {}, { commits: [{ sha: SHA(4), message: 'public one' }] }),
      ]),
    );
    const commits = await latestCommits();
    expect(commits.map((c) => c.message)).toEqual(['public one']);
  });

  it('returns [] when the response is malformed', async () => {
    setup();
    fetchMock.mockResolvedValue(json({ message: 'nope' }));
    expect(await latestCommits()).toEqual([]);
  });

  it.each([500, 403, 429])('returns [] on HTTP %i', async (status) => {
    setup();
    fetchMock.mockResolvedValue(json({ message: 'rate limit exceeded' }, status));
    expect(await latestCommits()).toEqual([]);
  });

  it('returns [] when the network fails, without logging the token', async () => {
    setup({ GITHUB_USER: 'me', GITHUB_TOKEN: 'ghp_secret' });
    fetchMock.mockRejectedValue(new TypeError('fetch failed'));
    expect(await latestCommits()).toEqual([]);
    const logged = JSON.stringify([
      vi.mocked(console.error).mock.calls,
      vi.mocked(console.warn).mock.calls,
    ]);
    expect(logged).not.toContain('ghp_secret');
  });

  it('returns [] when a commit lookup is rate limited', async () => {
    setup();
    fetchMock.mockImplementation(async (url: string) =>
      url.includes('/events/public') ? json([push(3)]) : json({}, 403),
    );
    expect(await latestCommits()).toEqual([]);
  });

  it('sends the token only when one is set', async () => {
    setup();
    fetchMock.mockResolvedValue(json([]));
    await latestCommits();
    expect(fetchMock.mock.calls[0]![1].headers).not.toHaveProperty('Authorization');

    closeDb();
    resetSwrForTests();
    setup({ GITHUB_USER: 'me', GITHUB_TOKEN: 'ghp_secret' });
    await latestCommits();
    expect(fetchMock.mock.calls[1]![1].headers).toMatchObject({
      Authorization: 'Bearer ghp_secret',
    });
  });

  it('returns at most 5 commits', async () => {
    setup();
    fetchMock.mockResolvedValue(
      json([push(1, {}, commitsOf(4, 'a', 100)), push(2, {}, commitsOf(4, 'b', 200))]),
    );
    const commits = await latestCommits();
    expect(commits).toHaveLength(5);
    expect(commits[0]!.message).toBe('b3');
  });

  it('looks up at most 5 pushes without commits', async () => {
    setup();
    fetchMock.mockImplementation(async (url: string) =>
      url.includes('/events/public')
        ? json(Array.from({ length: 8 }, (_, i) => push(i + 1)))
        : json({ commit: { message: 'msg' } }),
    );
    const commits = await latestCommits();
    // Same message, different shas: all kept, capped at 5 (and 5 lookups + the events call).
    expect(commits).toHaveLength(5);
    expect(fetchMock).toHaveBeenCalledTimes(6);
  });
});

describe('latestCommits, in order', () => {
  it('sorts pushes by date and leaves out the ones GitHub writes for a merge', async () => {
    setup();
    fetchMock.mockResolvedValue(
      json([
        push(2, {}, { commits: [{ sha: SHA(2), message: 'older' }] }),
        push(5, {}, { commits: [{ sha: SHA(5), message: 'Merge pull request #4 from me/x' }] }),
        push(4, {}, { commits: [{ sha: SHA(4), message: 'newer' }] }),
      ]),
    );
    expect((await latestCommits()).map(({ message }) => message)).toEqual(['newer', 'older']);
  });
});

describe('contributions', () => {
  const page = (days: number) =>
    Array.from({ length: days }, (_, i) => {
      const date = new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10);
      return `<td id="d${i}" data-date="${date}" data-level="1"></td><tool-tip for="d${i}">2 contributions on some day.</tool-tip>`;
    }).join('');
  const html = (body: string, status = 200) => new Response(body, { status });

  it('is null and asks nothing when not configured', async () => {
    setup({});
    expect(await contributions()).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });
  it('reads the public calendar, and never sends the token', async () => {
    setup({ GITHUB_USER: 'me', GITHUB_TOKEN: 'secret' });
    fetchMock.mockResolvedValue(html(page(365)));
    expect(await contributions()).toMatchObject({ total: 730 });
    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toBe('https://github.com/users/me/contributions');
    expect(JSON.stringify(init)).not.toContain('secret');
  });
  it('is null when the request fails or the page is another one', async () => {
    setup();
    fetchMock.mockResolvedValue(html('', 500));
    expect(await contributions()).toBeNull();
    closeDb();
    resetSwrForTests();
    setup();
    fetchMock.mockResolvedValue(html('<html>Sign in</html>'));
    expect(await contributions()).toBeNull();
  });
});
