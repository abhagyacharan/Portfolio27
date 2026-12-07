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

import { closeDb, getDb } from './db';
import { resetEnvForTests } from './env';
import { currentTrack, parseRecentTrack, recentTrack } from './lastfm';
import { resetSwrForTests } from './swr';

const KEY = 'sekrit-api-key-123';
let dir: string;
let fetchMock: MockInstance<typeof fetch>;
let errors: MockInstance<typeof console.error>;
let warnings: MockInstance<typeof console.warn>;

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status });
}

function configure(on: boolean) {
  vi.stubEnv('LASTFM_API_KEY', on ? KEY : '');
  vi.stubEnv('LASTFM_USER', on ? 'someone' : '');
  resetEnvForTests();
}

const nowPlayingTrack = {
  name: 'Song',
  artist: { '#text': 'Band' },
  url: 'https://www.last.fm/music/Band/_/Song',
  '@attr': { nowplaying: 'true' },
};
const playing = { recenttracks: { track: [nowPlayingTrack] } };
const played = {
  recenttracks: {
    track: [
      {
        name: 'Older',
        artist: { '#text': 'Group' },
        url: 'http://insecure.example/x',
        date: { uts: '1700000000', '#text': '14 Nov 2023' },
      },
    ],
  },
};

beforeAll(() => {
  dir = mkdtempSync(path.join(tmpdir(), 'portfolio-lastfm-'));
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
  configure(true);
  fetchMock = vi.spyOn(globalThis, 'fetch');
  errors = vi.spyOn(console, 'error').mockImplementation(() => {});
  warnings = vi.spyOn(console, 'warn').mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('recentTrack', () => {
  it('is null without credentials and does not fetch', async () => {
    configure(false);
    expect(await recentTrack()).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('reads a now playing track with no playedAt', async () => {
    fetchMock.mockResolvedValue(json(playing));
    expect(await recentTrack()).toEqual({
      title: 'Song',
      artist: 'Band',
      url: 'https://www.last.fm/music/Band/_/Song',
      nowPlaying: true,
    });
    const [url, init] = fetchMock.mock.calls[0]!;
    expect(String(url)).toContain('method=user.getrecenttracks');
    expect(String(url)).toContain('limit=1');
    expect(init).toMatchObject({ headers: { 'User-Agent': 'portfolio27' } });
    expect(init?.cache).toBeUndefined();
    expect(init?.signal).toBeInstanceOf(AbortSignal);
  });

  it('reads a last played track with an ISO playedAt and drops non-https urls', async () => {
    fetchMock.mockResolvedValue(json(played));
    expect(await recentTrack()).toEqual({
      title: 'Older',
      artist: 'Group',
      nowPlaying: false,
      playedAt: '2023-11-14T22:13:20.000Z',
    });
  });

  it('is null for a malformed response', async () => {
    fetchMock.mockResolvedValue(json({ error: 6, message: 'User not found' }));
    expect(await recentTrack()).toBeNull();
  });

  it.each([500, 429])('is null on HTTP %i', async (status) => {
    fetchMock.mockResolvedValue(json({}, status));
    expect(await recentTrack()).toBeNull();
  });

  it('never logs the api key, even when the request throws', async () => {
    fetchMock.mockRejectedValue(new TypeError(`failed https://x/?api_key=${KEY}`));
    expect(await recentTrack()).toBeNull();
    fetchMock.mockResolvedValue(json({}, 500));
    resetSwrForTests();
    getDb().exec('DELETE FROM cache');
    expect(await recentTrack()).toBeNull();
    expect(errors).toHaveBeenCalled();
    const logged = JSON.stringify([...errors.mock.calls, ...warnings.mock.calls]);
    expect(logged).not.toContain(KEY);
  });
});

describe('parseRecentTrack', () => {
  it('accepts a single track object and rejects a played track without a date', () => {
    expect(parseRecentTrack({ recenttracks: { track: nowPlayingTrack } })).toMatchObject({
      title: 'Song',
    });
    expect(
      parseRecentTrack({ recenttracks: { track: [{ name: 'A', artist: { '#text': 'B' } }] } }),
    ).toBeNull();
  });
});

describe('currentTrack', () => {
  const live = { title: 'Live', artist: 'Band', nowPlaying: true };
  const curated = [
    { title: 'Album', artist: 'Artist', kind: 'album' as const, link: 'https://example.com/a' },
    { title: 'Two', artist: 'Other', kind: 'album' as const },
  ];

  it('prefers the live track', () => {
    expect(currentTrack(live, curated)).toBe(live);
  });

  it('falls back to the first curated entry', () => {
    expect(currentTrack(null, curated)).toEqual({
      title: 'Album',
      artist: 'Artist',
      nowPlaying: false,
      url: 'https://example.com/a',
    });
  });

  it('is null with nothing at all', () => {
    expect(currentTrack(null, [])).toBeNull();
  });
});
