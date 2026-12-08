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
import { currentTrack, parseListen, recentTrack } from './listenbrainz';
import { resetSwrForTests } from './swr';

let dir: string;
let fetchMock: MockInstance<typeof fetch>;
let errors: MockInstance<typeof console.error>;
let warnings: MockInstance<typeof console.warn>;

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status });
}

function configure(on: boolean) {
  vi.stubEnv('LISTENBRAINZ_USER', on ? 'some one' : '');
  resetEnvForTests();
}

const nothingPlaying = { payload: { count: 0, listens: [], playing_now: true, user_id: 'x' } };
const playing = {
  payload: {
    count: 1,
    playing_now: true,
    listens: [
      {
        playing_now: true,
        track_metadata: {
          artist_name: 'Band',
          track_name: 'Song',
          additional_info: { origin_url: 'https://music.youtube.com/watch?v=abc' },
        },
      },
    ],
  },
};
const lastListen = {
  payload: {
    count: 1,
    listens: [
      {
        listened_at: 1700000000,
        track_metadata: {
          artist_name: 'Group',
          track_name: 'Older',
          additional_info: { origin_url: 'http://insecure.example/x' },
        },
      },
    ],
  },
};

beforeAll(() => {
  dir = mkdtempSync(path.join(tmpdir(), 'portfolio-listenbrainz-'));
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
  it('is null without a username and does not fetch', async () => {
    configure(false);
    expect(await recentTrack()).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('reads what is playing now, with its YouTube Music link and no playedAt', async () => {
    fetchMock.mockResolvedValue(json(playing));
    expect(await recentTrack()).toEqual({
      title: 'Song',
      artist: 'Band',
      url: 'https://music.youtube.com/watch?v=abc',
      nowPlaying: true,
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0]!;
    // The username is escaped into the path.
    expect(String(url)).toBe('https://api.listenbrainz.org/1/user/some%20one/playing-now');
    expect(init).toMatchObject({ headers: { 'User-Agent': 'portfolio27' } });
    expect(init?.signal).toBeInstanceOf(AbortSignal);
  });

  it('falls back to the last listen, with an ISO playedAt, dropping non-https links', async () => {
    fetchMock.mockResolvedValueOnce(json(nothingPlaying)).mockResolvedValueOnce(json(lastListen));
    expect(await recentTrack()).toEqual({
      title: 'Older',
      artist: 'Group',
      nowPlaying: false,
      playedAt: '2023-11-14T22:13:20.000Z',
    });
    expect(String(fetchMock.mock.calls[1]![0])).toBe(
      'https://api.listenbrainz.org/1/user/some%20one/listens?count=1',
    );
  });

  it('is null with nothing played yet', async () => {
    fetchMock.mockResolvedValue(json(nothingPlaying));
    expect(await recentTrack()).toBeNull();
  });

  it('is null for a malformed response', async () => {
    fetchMock.mockResolvedValue(json({ code: 404, error: 'Cannot find user' }));
    expect(await recentTrack()).toBeNull();
  });

  it.each([404, 429, 500])('is null on HTTP %i, and logs only the status', async (status) => {
    fetchMock.mockResolvedValue(json({}, status));
    expect(await recentTrack()).toBeNull();
    const logged = JSON.stringify([...errors.mock.calls, ...warnings.mock.calls]);
    expect(logged).not.toContain('some one');
  });
});

describe('parseListen', () => {
  it('rejects a past listen without a time', () => {
    const noTime = {
      payload: { listens: [{ track_metadata: { artist_name: 'A', track_name: 'B' } }] },
    };
    expect(parseListen(noTime, false)).toBeNull();
    expect(parseListen(noTime, true)).toMatchObject({ title: 'B', nowPlaying: true });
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
