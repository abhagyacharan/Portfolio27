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

import type { LatLng } from '@/lib/live';
import { closeDb, getDb, readStravaToken, writeStravaToken } from './db';
import { resetEnvForTests } from './env';
import { bikeTag, MAX_PAGES, movesSummary, PAGE_SIZE, wallMapPaths } from './strava';
import { resetSwrForTests } from './swr';

/* --- fixtures --- */

/** Google's polyline encoding, so fixtures can carry real-looking routes. */
function encodePolyline(points: LatLng[]): string {
  let out = '';
  let prevLat = 0;
  let prevLng = 0;
  const encode = (value: number) => {
    let v = value < 0 ? ~(value << 1) : value << 1;
    while (v >= 0x20) {
      out += String.fromCharCode((0x20 | (v & 0x1f)) + 63);
      v >>= 5;
    }
    out += String.fromCharCode(v + 63);
  };
  for (const [lat, lng] of points) {
    const iLat = Math.round(lat * 1e5);
    const iLng = Math.round(lng * 1e5);
    encode(iLat - prevLat);
    encode(iLng - prevLng);
    prevLat = iLat;
    prevLng = iLng;
  }
  return out;
}

/** A route north-east from a point near Hyderabad, `lengthM` long, in 50 m steps. */
function route(lat: number, lng: number, lengthM: number): LatLng[] {
  const steps = Math.max(1, Math.round(lengthM / 50));
  const deg = 50 / 111_195;
  return Array.from(
    { length: steps + 1 },
    (_, i) => [lat + i * deg * 0.8, lng + i * deg * 0.6] as LatLng,
  );
}

const HOME: LatLng = [17.41237, 78.43391];

type Raw = Record<string, unknown>;

let nextId = 1;
/** A Strava summary activity, public by default, with every field Strava sends that matters. */
function raw(overrides: Raw = {}): Raw {
  const id = nextId++;
  const points = route(HOME[0], HOME[1], 4000);
  return {
    id,
    name: `Secret name ${id}`,
    type: 'Run',
    sport_type: 'Run',
    distance: 5234.6,
    moving_time: 1570,
    elapsed_time: 1700,
    // An hour ago, so it is always "this year" (bar the first hour of January).
    start_date: new Date(Date.now() - 3_600_000).toISOString(),
    start_latlng: points[0],
    end_latlng: points[points.length - 1],
    visibility: 'everyone',
    private: false,
    manual: false,
    trainer: false,
    athlete: { id: 4242 },
    map: { id: `a${id}`, summary_polyline: encodePolyline(points), resource_state: 2 },
    ...overrides,
  };
}

/* --- fetch mock --- */

type Handler = (url: URL, init: RequestInit | undefined) => Response | Promise<Response>;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

let fetchMock: MockInstance<typeof fetch>;
let tokenCalls: URLSearchParams[];
let activityAuth: string[];

/** Routes the token endpoint and the activities pages to the given handlers. */
function mockStrava({
  token = () => json({ access_token: 'acc-new', refresh_token: 'ref-new', expires_at: inHours(6) }),
  pages = [[raw()]],
}: {
  token?: Handler;
  pages?: Raw[][] | ((page: number) => Response);
} = {}) {
  tokenCalls = [];
  activityAuth = [];
  fetchMock = vi.fn(async (input: string | URL | Request, init?: RequestInit) => {
    const url = new URL(typeof input === 'string' ? input : input.toString());
    if (url.href === 'https://www.strava.com/oauth/token') {
      tokenCalls.push(new URLSearchParams(String(init?.body)));
      return token(url, init);
    }
    if (url.origin + url.pathname === 'https://www.strava.com/api/v3/athlete/activities') {
      activityAuth.push(new Headers(init?.headers).get('Authorization') ?? '');
      const page = Number(url.searchParams.get('page'));
      if (typeof pages === 'function') return pages(page);
      return json(pages[page - 1] ?? []);
    }
    throw new Error(`unexpected fetch ${url.href}`);
  }) as unknown as MockInstance<typeof fetch>;
  vi.stubGlobal('fetch', fetchMock);
}

const inHours = (h: number) => Math.floor(Date.now() / 1000) + h * 3600;

function configure() {
  vi.stubEnv('STRAVA_CLIENT_ID', '12345');
  vi.stubEnv('STRAVA_CLIENT_SECRET', 'client-secret-value');
  vi.stubEnv('STRAVA_REFRESH_TOKEN', 'seed-refresh');
  resetEnvForTests();
}

/** Forget cached data (as if an hour went by with nothing stored) but keep the token. */
function clearCache() {
  getDb().exec('DELETE FROM cache');
  resetSwrForTests();
}

/* --- setup --- */

let dir: string;
let errors: MockInstance<typeof console.error>;

beforeAll(() => {
  dir = mkdtempSync(path.join(tmpdir(), 'portfolio-strava-'));
});

afterAll(() => {
  closeDb();
  vi.unstubAllEnvs();
  resetEnvForTests();
  rmSync(dir, { recursive: true, force: true });
});

beforeEach(() => {
  vi.stubEnv('DATA_DIR', dir);
  for (const name of ['STRAVA_CLIENT_ID', 'STRAVA_CLIENT_SECRET', 'STRAVA_REFRESH_TOKEN'])
    vi.stubEnv(name, '');
  resetEnvForTests();
  getDb().exec('DELETE FROM cache; DELETE FROM strava_token;');
  resetSwrForTests();
  errors = vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  resetEnvForTests();
});

/* --- tests --- */

describe('without Strava set up', () => {
  it('returns null and never fetches', async () => {
    mockStrava();
    expect(await movesSummary()).toBeNull();
    expect(await wallMapPaths()).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('needs all three variables', async () => {
    vi.stubEnv('STRAVA_CLIENT_ID', '12345');
    vi.stubEnv('STRAVA_REFRESH_TOKEN', 'seed-refresh');
    resetEnvForTests();
    mockStrava();
    expect(await movesSummary()).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe('privacy', () => {
  it('counts and lists only activities visible to Everyone', async () => {
    configure();
    mockStrava({
      pages: [
        [
          raw({ distance: 5000 }),
          raw({ distance: 7000, visibility: 'followers_only' }),
          raw({ distance: 9000, visibility: 'only_me' }),
          raw({ distance: 11_000, visibility: 'everyone', private: true }),
          raw({ distance: 13_000, visibility: undefined }),
          raw({ distance: 2000, sport_type: 'Ride', type: 'Ride', visibility: 'followers_only' }),
        ],
      ],
    });
    const summary = await movesSummary();
    expect(summary).not.toBeNull();
    expect(summary!.allTime.run).toEqual({ count: 1, distanceM: 5000, movingS: 1570 });
    expect(summary!.thisYear.run.count).toBe(1);
    expect(summary!.allTime.ride.count).toBe(0);
    expect(summary!.recent.map((a) => a.distanceM)).toEqual([5000]);
  });

  it('is null when nothing is public', async () => {
    configure();
    mockStrava({ pages: [[raw({ visibility: 'followers_only' }), raw({ private: true })]] });
    expect(await movesSummary()).toBeNull();
    expect(await wallMapPaths()).toBeNull();
  });

  it('never returns or stores coordinates, polylines or other Strava fields', async () => {
    configure();
    const activities = [
      raw(),
      raw({ start_date: '2026-11-30T01:00:00Z', sport_type: 'Ride', type: 'Ride' }),
    ];
    mockStrava({ pages: [activities] });
    const summary = await movesSummary();
    const paths = await wallMapPaths();
    expect(summary!.recent.every((a) => typeof a.path === 'string')).toBe(true);
    expect(paths).toHaveLength(2);

    const stored = getDb().prepare('SELECT value FROM cache').all();
    const outputs = [JSON.stringify(summary), JSON.stringify(paths), JSON.stringify(stored)];
    for (const output of outputs) {
      // Projected paths have one decimal at most; coordinates have five. (ISO times aside.)
      const withoutTimes = output.replace(/\d{4}-\d\d-\d\dT[\d:.]+Z/g, '');
      expect(withoutTimes).not.toMatch(/\d\.\d{2,}/);
      expect(output).not.toContain(String(HOME[0]));
      expect(output).not.toContain(String(HOME[1]));
      for (const activity of activities) {
        expect(output).not.toContain(
          (activity.map as { summary_polyline: string }).summary_polyline,
        );
      }
      for (const field of ['latlng', 'polyline', 'Secret name', 'athlete', 'elapsed', '"id"'])
        expect(output).not.toContain(field);
    }
    // Every recent activity has exactly the shared shape.
    for (const activity of summary!.recent)
      expect(Object.keys(activity).sort()).toEqual(
        ['distanceM', 'movingS', 'path', 'startDate', 'type'].sort(),
      );
  });

  it('trims the ends: a short route gets no path, a long one starts away from home', async () => {
    configure();
    const short = route(HOME[0], HOME[1], 900);
    mockStrava({
      pages: [
        [
          raw({ map: { summary_polyline: encodePolyline(short) } }),
          raw({ start_date: '2026-12-01T00:30:00Z' }),
        ],
      ],
    });
    const summary = await movesSummary();
    expect(summary!.recent[0]!.path).toBeUndefined();
    expect(summary!.recent[1]!.path).toMatch(/^M[\d.]+ [\d.]+ L/);
    // Only the long route reaches the wall map.
    expect(await wallMapPaths()).toHaveLength(1);
  });

  it('draws no route for manual, trainer, virtual or map-less activities', async () => {
    configure();
    mockStrava({
      pages: [
        [
          raw({ manual: true }),
          raw({ trainer: true }),
          raw({ sport_type: 'VirtualRide', type: 'VirtualRide' }),
          raw({ map: { summary_polyline: '' } }),
          raw({ map: null }),
        ],
      ],
    });
    const summary = await movesSummary();
    expect(summary!.recent).toHaveLength(5);
    expect(summary!.recent.some((a) => a.path)).toBe(false);
    expect(summary!.allTime.ride.count).toBe(1);
    expect(await wallMapPaths()).toBeNull();
  });
});

describe('activities', () => {
  it('drops unknown kinds and maps the rest', async () => {
    configure();
    mockStrava({
      pages: [
        [
          raw({ sport_type: 'TrailRun', type: 'Run', distance: 1000 }),
          raw({ sport_type: 'GravelRide', type: 'Ride', distance: 2000 }),
          raw({ sport_type: 'Hike', type: 'Hike', distance: 3000 }),
          raw({ sport_type: 'Swim', type: 'Swim', distance: 4000 }),
          raw({ sport_type: 'Yoga', type: 'Yoga', distance: 0 }),
          raw({ distance: 'not a number' }),
        ],
      ],
    });
    const summary = await movesSummary();
    expect(summary!.allTime.run.distanceM).toBe(1000);
    expect(summary!.allTime.ride.distanceM).toBe(2000);
    expect(summary!.allTime.walk.distanceM).toBe(3000);
    expect(summary!.recent).toHaveLength(3);
  });

  it('splits this year from all time and keeps the 10 newest, newest first', async () => {
    configure();
    const year = new Date().getUTCFullYear();
    const older = Array.from({ length: 12 }, (_, i) =>
      raw({ start_date: `${year - 1}-0${(i % 9) + 1}-10T00:30:00Z`, distance: 1000 }),
    );
    const recent = raw({ start_date: `${year}-01-01T00:30:00Z`, distance: 5000 });
    mockStrava({ pages: [[...older, recent]] });
    const summary = await movesSummary();
    expect(summary!.thisYear.run).toMatchObject({ count: 1, distanceM: 5000 });
    expect(summary!.allTime.run).toMatchObject({ count: 13, distanceM: 17_000 });
    expect(summary!.recent).toHaveLength(10);
    expect(summary!.recent[0]!.startDate).toBe(`${year}-01-01T00:30:00.000Z`);
    const times = summary!.recent.map((a) => Date.parse(a.startDate));
    expect([...times].sort((a, b) => b - a)).toEqual(times);
  });

  it('reads pages until a short one', async () => {
    configure();
    const full = Array.from({ length: PAGE_SIZE }, () => raw({ map: null }));
    mockStrava({ pages: [full, [raw({ map: null })]] });
    const summary = await movesSummary();
    expect(activityAuth).toHaveLength(2);
    expect(summary!.allTime.run.count).toBe(PAGE_SIZE + 1);
  });

  it('stops at the page cap', async () => {
    configure();
    const full = Array.from({ length: PAGE_SIZE }, () => raw({ map: null }));
    mockStrava({ pages: () => json(full) });
    await movesSummary();
    expect(activityAuth).toHaveLength(MAX_PAGES);
  });

  it('builds the bike tag from this year’s rides', async () => {
    configure();
    mockStrava({
      pages: [
        [
          raw({ sport_type: 'Ride', type: 'Ride', distance: 212_300 }),
          raw({ sport_type: 'EBikeRide', type: 'EBikeRide', distance: 100_000 }),
        ],
      ],
    });
    const summary = await movesSummary();
    expect(bikeTag(summary, { bikeTag: '{distance} this year' })).toBe('312 km this year');
    expect(bikeTag(null, { bikeTag: '{distance} this year' })).toBeNull();
  });
});

describe('tokens', () => {
  it('seeds from the env, then saves the rotated refresh token and uses it next time', async () => {
    configure();
    mockStrava({
      token: () => json({ access_token: 'acc-1', refresh_token: 'ref-rotated-1', expires_at: 1 }),
    });
    await movesSummary();
    expect(tokenCalls).toHaveLength(1);
    expect(Object.fromEntries(tokenCalls[0]!)).toEqual({
      client_id: '12345',
      client_secret: 'client-secret-value',
      grant_type: 'refresh_token',
      refresh_token: 'seed-refresh',
    });
    expect(activityAuth).toEqual(['Bearer acc-1']);
    expect(fetchMock.mock.calls[0]![1]).toMatchObject({ method: 'POST' });
    expect(fetchMock.mock.calls[0]![1]?.cache).toBeUndefined();
    expect(readStravaToken()).toEqual({
      refreshToken: 'ref-rotated-1',
      accessToken: 'acc-1',
      expiresAt: 1,
    });

    // The access token above has expired; the next refresh must use the rotated token.
    clearCache();
    mockStrava({
      token: () =>
        json({ access_token: 'acc-2', refresh_token: 'ref-rotated-2', expires_at: inHours(6) }),
    });
    await movesSummary();
    expect(tokenCalls[0]!.get('refresh_token')).toBe('ref-rotated-1');
    expect(activityAuth).toEqual(['Bearer acc-2']);
    expect(readStravaToken()?.refreshToken).toBe('ref-rotated-2');
  });

  it('keeps using a valid stored access token without refreshing', async () => {
    configure();
    writeStravaToken({
      refreshToken: 'ref-stored',
      accessToken: 'acc-stored',
      expiresAt: inHours(2),
    });
    mockStrava();
    expect(await movesSummary()).not.toBeNull();
    expect(tokenCalls).toHaveLength(0);
    expect(activityAuth).toEqual(['Bearer acc-stored']);
    // The SQLite cache is the only cache layer (ADR 0013).
    for (const [, init] of fetchMock.mock.calls) {
      expect(init?.cache).toBeUndefined();
      expect(init?.signal).toBeInstanceOf(AbortSignal);
    }
  });

  it('refreshes a token that expires within 5 minutes', async () => {
    configure();
    writeStravaToken({
      refreshToken: 'ref-stored',
      accessToken: 'acc-stored',
      expiresAt: Math.floor(Date.now() / 1000) + 120,
    });
    mockStrava();
    await movesSummary();
    expect(tokenCalls.map((call) => call.get('refresh_token'))).toEqual(['ref-stored']);
    expect(activityAuth).toEqual(['Bearer acc-new']);
    expect(readStravaToken()).toMatchObject({ refreshToken: 'ref-new', accessToken: 'acc-new' });
  });

  it('keeps the old refresh token when Strava does not send a new one', async () => {
    configure();
    mockStrava({ token: () => json({ access_token: 'acc-1', expires_at: inHours(6) }) });
    await movesSummary();
    expect(readStravaToken()?.refreshToken).toBe('seed-refresh');
  });

  it('falls back to the env seed when the stored refresh token is rejected', async () => {
    configure();
    writeStravaToken({ refreshToken: 'ref-revoked', accessToken: null, expiresAt: null });
    mockStrava({
      token: (_url, init) =>
        new URLSearchParams(String(init?.body)).get('refresh_token') === 'ref-revoked'
          ? json({ message: 'Bad Request' }, 400)
          : json({ access_token: 'acc-seed', refresh_token: 'ref-seed-2', expires_at: inHours(6) }),
    });
    expect(await movesSummary()).not.toBeNull();
    expect(tokenCalls.map((call) => call.get('refresh_token'))).toEqual([
      'ref-revoked',
      'seed-refresh',
    ]);
    expect(readStravaToken()?.refreshToken).toBe('ref-seed-2');
  });
});

describe('failures fall back to null', () => {
  const secrets = ['client-secret-value', 'seed-refresh', 'acc-new', 'ref-new', 'acc-stored'];

  function expectNoSecretsLogged() {
    const logged = JSON.stringify(errors.mock.calls);
    expect(logged).toContain('strava');
    for (const secret of secrets) expect(logged).not.toContain(secret);
  }

  it.each([401, 429, 500])('token endpoint %i', async (status) => {
    configure();
    mockStrava({ token: () => json({ message: 'nope', token: 'seed-refresh' }, status) });
    expect(await movesSummary()).toBeNull();
    expect(await wallMapPaths()).toBeNull();
    expect(readStravaToken()).toBeNull();
    expectNoSecretsLogged();
  });

  it.each([401, 429, 500])('activities %i', async (status) => {
    configure();
    writeStravaToken({
      refreshToken: 'ref-stored',
      accessToken: 'acc-stored',
      expiresAt: inHours(2),
    });
    mockStrava({ pages: () => json({ message: 'nope' }, status) });
    expect(await movesSummary()).toBeNull();
    expectNoSecretsLogged();
  });

  it('a failing later page drops the whole refresh (no partial totals)', async () => {
    configure();
    const full = Array.from({ length: PAGE_SIZE }, () => raw({ map: null }));
    mockStrava({ pages: (page) => (page === 1 ? json(full) : json({}, 500)) });
    expect(await movesSummary()).toBeNull();
  });

  it('a network error or a malformed body', async () => {
    configure();
    mockStrava({
      token: () => {
        throw new TypeError('fetch failed');
      },
    });
    expect(await movesSummary()).toBeNull();

    clearCache();
    mockStrava({ pages: () => json({ not: 'a list' }) });
    expect(await movesSummary()).toBeNull();
  });
});
