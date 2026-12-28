import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

import { closeDb } from './db';
import { resetEnvForTests } from './env';
import { contributions } from './github';
import { resetSwrForTests } from './swr';

const dirs: string[] = [];

const fetchMock = vi.fn();

function setup(env: Record<string, string> = { GITHUB_USER: 'me' }) {
  const dir = mkdtempSync(path.join(tmpdir(), 'portfolio-github-'));
  dirs.push(dir);
  vi.stubEnv('DATA_DIR', dir);
  vi.stubEnv('GITHUB_USER', '');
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
  it('reads the public calendar as anyone would, without signing in', async () => {
    setup({ GITHUB_USER: 'me' });
    fetchMock.mockResolvedValue(html(page(365)));
    expect(await contributions()).toMatchObject({ total: 730 });
    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toBe('https://github.com/users/me/contributions');
    expect(new Headers(init.headers).has('authorization')).toBe(false);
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
