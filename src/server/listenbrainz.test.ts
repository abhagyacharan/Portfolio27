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
// Cover downloads have their own tests; here they would eat the mocked responses.
vi.mock('./covers', () => ({ warmCovers: vi.fn() }));

import { closeDb, getDb } from './db';
import { resetEnvForTests } from './env';
import {
  coverFromPlays,
  currentTrack,
  parseListen,
  parseLookup,
  parsePlays,
  parseTopAlbums,
  recentTrack,
  topAlbums,
} from './listenbrainz';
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
    // Playing now, then the recent plays (no earlier match, so no cover).
    fetchMock.mockResolvedValueOnce(json(playing)).mockResolvedValueOnce(json(nothingPlaying));
    expect(await recentTrack()).toEqual({
      title: 'Song',
      artist: 'Band',
      url: 'https://music.youtube.com/watch?v=abc',
      nowPlaying: true,
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(String(fetchMock.mock.calls[1]![0])).toBe(
      'https://api.listenbrainz.org/1/user/some%20one/listens?count=100',
    );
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

const R1 = '8513347a-e591-42b3-bf79-da6a1b96dc4a';
const R2 = 'c945d0df-5192-4276-bbb6-55667ac916cf';
const mapped = (title: string, artist: string, release: string, mbid?: string) => ({
  listened_at: 1700000000,
  track_metadata: {
    artist_name: artist,
    track_name: title,
    release_name: release,
    ...(mbid ? { mbid_mapping: { caa_id: 1, caa_release_mbid: mbid } } : {}),
  },
});
const plays = {
  payload: {
    listens: [
      mapped('Other', 'Band', 'The Album', R1),
      mapped('Unmapped', 'Band', 'Unknown'),
      mapped('Mawaa Enthaina', 'Thaman S', 'Guntur Kaaram', R2),
      mapped('Kurchi Madathapetti', 'Thaman S', 'Guntur Kaaram', R2),
    ],
  },
};

describe('covers', () => {
  it('puts the cover of a matched listen on the track', () => {
    expect(parseListen({ payload: { listens: [mapped('A', 'B', 'C', R1)] } }, false)).toMatchObject(
      { cover: `/api/cover/${R1}` },
    );
    // No art (caa_id null) or a bad id: no cover.
    const noArt = {
      payload: {
        listens: [
          {
            listened_at: 1,
            track_metadata: {
              artist_name: 'B',
              track_name: 'A',
              mbid_mapping: { caa_id: null, caa_release_mbid: R1 },
            },
          },
        ],
      },
    };
    expect(parseListen(noArt, false)?.cover).toBeUndefined();
    expect(
      parseListen({ payload: { listens: [mapped('A', 'B', 'C', 'x/../y')] } }, false)?.cover,
    ).toBeUndefined();
  });

  it('finds a playing song cover from an earlier play of the song, else of the album', () => {
    const list = parsePlays(plays);
    expect(coverFromPlays({ title: 'mawaa enthaina', artist: 'Thaman S' }, list)).toBe(
      `/api/cover/${R2}`,
    );
    expect(
      coverFromPlays({ title: 'New One', artist: 'Thaman S', release: 'Guntur Kaaram' }, list),
    ).toBe(`/api/cover/${R2}`);
    expect(coverFromPlays({ title: 'Unmapped', artist: 'Band' }, list)).toBeUndefined();
    // Same album name by someone else does not count.
    expect(
      coverFromPlays({ title: 'X', artist: 'Someone', release: 'Guntur Kaaram' }, list),
    ).toBeUndefined();
  });

  it('gives a playing song the cover found in recent plays', async () => {
    const playingKnown = {
      payload: {
        listens: [
          {
            playing_now: true,
            track_metadata: { artist_name: 'Thaman S', track_name: 'Mawaa Enthaina' },
          },
        ],
      },
    };
    fetchMock.mockResolvedValueOnce(json(playingKnown)).mockResolvedValueOnce(json(plays));
    expect(await recentTrack()).toMatchObject({ nowPlaying: true, cover: `/api/cover/${R2}` });
  });

  it('looks a song up with the token when no earlier play has it, never logging the token', async () => {
    vi.stubEnv('LISTENBRAINZ_TOKEN', 'secret-token');
    resetEnvForTests();
    fetchMock
      .mockResolvedValueOnce(json(playing))
      .mockResolvedValueOnce(json(nothingPlaying))
      .mockResolvedValueOnce(json({ release_mbid: R1 }));
    expect(await recentTrack()).toMatchObject({ cover: `/api/cover/${R1}` });
    const [url, init] = fetchMock.mock.calls[2]!;
    expect(String(url)).toContain('/1/metadata/lookup/?artist_name=Band&recording_name=Song');
    expect(init).toMatchObject({ headers: { Authorization: 'Token secret-token' } });
    // The other requests carry no token.
    expect(fetchMock.mock.calls[0]![1]).not.toMatchObject({
      headers: { Authorization: expect.anything() },
    });
    const logged = JSON.stringify([...errors.mock.calls, ...warnings.mock.calls]);
    expect(logged).not.toContain('secret-token');
    vi.stubEnv('LISTENBRAINZ_TOKEN', '');
    resetEnvForTests();
  });

  it('reads a lookup body, preferring the release with art', () => {
    expect(parseLookup({ release_mbid: R1, caa_release_mbid: R2 })).toBe(`/api/cover/${R2}`);
    expect(parseLookup({ release_mbid: R1 })).toBe(`/api/cover/${R1}`);
    expect(parseLookup({})).toBeUndefined();
    expect(parseLookup(null)).toBeUndefined();
  });
});

describe('topAlbums', () => {
  const stats = (n: number) => ({
    payload: {
      release_groups: Array.from({ length: n }, (_, i) => ({
        release_group_name: `Album ${i}`,
        artist_name: 'Artist',
        caa_id: i === 1 ? null : 1,
        caa_release_mbid: R1.replace(/.$/, String(i)),
      })),
    },
  });

  it('is empty without a username', async () => {
    configure(false);
    expect(await topAlbums()).toEqual([]);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('uses the monthly stats when there are enough albums with covers', async () => {
    fetchMock.mockResolvedValueOnce(json(stats(9)));
    const albums = await topAlbums();
    expect(albums).toHaveLength(6);
    expect(albums[0]).toEqual({
      title: 'Album 0',
      artist: 'Artist',
      kind: 'album',
      cover: `/api/cover/${R1.replace(/.$/, '0')}`,
    });
    // Album 1 has no art.
    expect(albums.map((a) => a.title)).not.toContain('Album 1');
    expect(String(fetchMock.mock.calls[0]![0])).toBe(
      'https://api.listenbrainz.org/1/user/some%20one/stats/release-groups?range=month&count=25',
    );
  });

  it('ranks the recent plays while stats are not computed yet (204)', async () => {
    fetchMock
      .mockResolvedValueOnce(new Response(null, { status: 204 }))
      .mockResolvedValueOnce(json(plays));
    expect(await topAlbums()).toEqual([
      { title: 'Guntur Kaaram', artist: 'Thaman S', kind: 'album', cover: `/api/cover/${R2}` },
      { title: 'The Album', artist: 'Band', kind: 'album', cover: `/api/cover/${R1}` },
    ]);
  });

  it('is empty when ListenBrainz fails', async () => {
    fetchMock.mockResolvedValue(json({}, 500));
    expect(await topAlbums()).toEqual([]);
  });

  it('parses only well-formed stats', () => {
    expect(parseTopAlbums(null)).toEqual([]);
    expect(parseTopAlbums({ payload: {} })).toEqual([]);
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
