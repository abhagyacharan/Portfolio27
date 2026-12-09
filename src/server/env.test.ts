import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

import {
  DEFAULT_DATA_DIR,
  dataDir,
  env,
  githubConfig,
  listenbrainzConfig,
  parseEnv,
  resetEnvForTests,
  stravaConfig,
} from './env';

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  resetEnvForTests();
});

describe('parseEnv', () => {
  it('treats an empty environment as "nothing set up"', () => {
    const e = parseEnv({});
    expect(githubConfig(e)).toBeNull();
    expect(stravaConfig(e)).toBeNull();
    expect(listenbrainzConfig(e)).toBeNull();
    expect(dataDir(e)).toBe(DEFAULT_DATA_DIR);
  });

  it('treats blank values as not set and trims the rest', () => {
    const e = parseEnv({ GITHUB_USER: '  octocat ', GITHUB_TOKEN: '   ', DATA_DIR: '' });
    expect(githubConfig(e)).toEqual({ user: 'octocat', token: null });
    expect(dataDir(e)).toBe(DEFAULT_DATA_DIR);
  });

  it('ignores an invalid value and warns with the name only', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const e = parseEnv({ GITHUB_USER: 'not a user!', STRAVA_CLIENT_ID: 'secret-looking-abc' });
    expect(githubConfig(e)).toBeNull();
    expect(e.STRAVA_CLIENT_ID).toBeUndefined();
    const lines = warn.mock.calls.map((call) => String(call[0]));
    expect(lines).toEqual([
      expect.stringContaining('GITHUB_USER'),
      expect.stringContaining('STRAVA_CLIENT_ID'),
    ]);
    expect(lines.join('\n')).not.toContain('not a user!');
    expect(lines.join('\n')).not.toContain('secret-looking-abc');
  });
});

describe('source configs', () => {
  it('github needs only the user; the token is optional', () => {
    expect(githubConfig(parseEnv({ GITHUB_USER: 'a-b' }))).toEqual({ user: 'a-b', token: null });
    expect(githubConfig(parseEnv({ GITHUB_USER: 'a-b', GITHUB_TOKEN: 't' }))).toEqual({
      user: 'a-b',
      token: 't',
    });
    expect(githubConfig(parseEnv({ GITHUB_TOKEN: 't' }))).toBeNull();
  });

  it('strava needs id, secret and the seed refresh token', () => {
    const full = { STRAVA_CLIENT_ID: '123', STRAVA_CLIENT_SECRET: 's', STRAVA_REFRESH_TOKEN: 'r' };
    expect(stravaConfig(parseEnv(full))).toEqual({
      clientId: '123',
      clientSecret: 's',
      refreshToken: 'r',
    });
    expect(stravaConfig(parseEnv({ ...full, STRAVA_REFRESH_TOKEN: undefined }))).toBeNull();
    expect(stravaConfig(parseEnv({ ...full, STRAVA_CLIENT_SECRET: '' }))).toBeNull();
  });

  it('listenbrainz needs only the user', () => {
    expect(listenbrainzConfig(parseEnv({ LISTENBRAINZ_USER: 'u' }))).toEqual({ user: 'u' });
    expect(
      listenbrainzConfig(parseEnv({ LISTENBRAINZ_USER: 'u', LISTENBRAINZ_TOKEN: ' t ' })),
    ).toEqual({ user: 'u', token: 't' });
    expect(listenbrainzConfig(parseEnv({ LISTENBRAINZ_USER: '  ' }))).toBeNull();
  });
});

describe('env', () => {
  it('reads process.env once and keeps the result', () => {
    vi.stubEnv('GITHUB_USER', 'first');
    expect(githubConfig()?.user).toBe('first');
    vi.stubEnv('GITHUB_USER', 'second');
    expect(env().GITHUB_USER).toBe('first');
    resetEnvForTests();
    expect(env().GITHUB_USER).toBe('second');
  });

  it('uses DATA_DIR when set', () => {
    vi.stubEnv('DATA_DIR', '/app/data');
    expect(dataDir()).toBe('/app/data');
  });
});
