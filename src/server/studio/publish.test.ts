import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

import { commitMessage, liveState, publish, publishState } from './publish';

// A GitHub of its own in a temporary folder, and a copy of it to work in.
let base: string;
let root: string;
const git = (cwd: string, ...args: string[]) =>
  execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const write = (file: string, text: string, cwd = root) => {
  mkdirSync(path.dirname(path.join(cwd, file)), { recursive: true });
  writeFileSync(path.join(cwd, file), text);
};
const clone = (name: string) => {
  git(base, 'clone', '--quiet', 'github.git', name);
  const cwd = path.join(base, name);
  git(cwd, 'config', 'user.name', 'Test');
  git(cwd, 'config', 'user.email', 'test@example.com');
  return cwd;
};
const ride = (title: string) =>
  `---\ntitle: '${title}'\ndate: 2027-01-10\nfrom: A\nto: B\ndistanceKm: 10\ncover:\n  src: /rides/x/a.jpg\n  alt: 'x'\n---\n\nText.\n`;

// Made once and copied for each test: starting git is slow on Windows.
let template: string;
beforeAll(() => {
  template = base = mkdtempSync(path.join(tmpdir(), 'studio-git-'));
  git(base, 'init', '--quiet', '--bare', '--initial-branch=main', 'github.git');
  root = clone('laptop');
  write('content/rides/old.mdx', ride('Old'));
  write('public/rides/old/a.jpg', 'a');
  write('src/code.ts', 'one');
  git(root, 'add', '.');
  git(root, 'commit', '--quiet', '-m', 'start');
  git(root, 'push', '--quiet', 'origin', 'HEAD:main');
  git(root, 'remote', 'set-url', 'origin', '../github.git');
}, 30_000);
afterAll(() => rmSync(template, { recursive: true, force: true, maxRetries: 5 }));
beforeEach(() => {
  base = mkdtempSync(path.join(tmpdir(), 'studio-git-'));
  cpSync(template, base, { recursive: true });
  root = path.join(base, 'laptop');
});
afterEach(() => rmSync(base, { recursive: true, force: true, maxRetries: 5 }));

describe('publishing', { timeout: 30_000 }, () => {
  it('knows what is new, changed and gone', async () => {
    expect(await publishState(root)).toEqual({ branch: 'main', changes: [], others: [] });
    write('content/rides/fresh.mdx', ride('Fresh'));
    write('public/rides/old/b.jpg', 'b');
    expect((await publishState(root)).changes).toEqual([
      { slug: 'fresh', what: 'new' },
      { slug: 'old', what: 'changed' },
    ]);
    rmSync(path.join(root, 'content/rides/old.mdx'));
    expect((await publishState(root)).changes).toContainEqual({ slug: 'old', what: 'removed' });
  });

  it('tells an entry that only moved from one that changed', async () => {
    const at = (order: number, title = 'Old') =>
      write('content/rides/old.mdx', ride(title).replace('from:', `order: ${order}\nfrom:`));
    at(2);
    expect((await publishState(root)).changes).toEqual([{ slug: 'old', what: 'moved' }]);
    at(2, 'New name');
    expect((await publishState(root)).changes).toEqual([{ slug: 'old', what: 'changed' }]);
    at(2);
    write('public/rides/old/b.jpg', 'b');
    expect((await publishState(root)).changes).toEqual([{ slug: 'old', what: 'changed' }]);
  });

  it('sends the rides and leaves other work alone', async () => {
    write('content/rides/fresh.mdx', ride('Fresh'));
    write('src/code.ts', 'half done');
    git(root, 'add', 'src/code.ts');
    expect(await publish(root)).toEqual({ ok: true, sent: true });
    const github = path.join(base, 'github.git');
    expect(git(github, 'show', '--name-only', '--format=%s', 'main').split('\n')).toEqual([
      'feat: add fresh on Life',
      '',
      'content/rides/fresh.mdx',
    ]);
    expect(git(root, 'status', '--porcelain')).toBe('M  src/code.ts');
    expect((await publishState(root)).changes).toEqual([]);
    expect(await publish(root)).toEqual({ ok: true, sent: false });
  });

  it('takes in what GitHub has first', async () => {
    const other = clone('other');
    write('src/other.ts', 'new', other);
    git(other, 'add', '.');
    git(other, 'commit', '--quiet', '-m', 'elsewhere');
    git(other, 'push', '--quiet', 'origin', 'main');
    write('content/rides/fresh.mdx', ride('Fresh'));
    expect(await publish(root)).toEqual({ ok: true, sent: true });
    expect(git(root, 'log', '--format=%s', '-2')).toBe('feat: add fresh on Life\nelsewhere');
  });

  it('sends nothing from another branch, or when an entry is broken', async () => {
    write('content/rides/broken.mdx', '---\ntitle: 1\n---\n');
    expect(await publish(root)).toMatchObject({
      ok: false,
      message: expect.stringContaining('broken'),
    });
    git(root, 'switch', '--quiet', '-c', 'feat/x');
    expect(await publish(root)).toMatchObject({
      ok: false,
      message: expect.stringContaining('feat/x'),
    });
    expect(git(path.join(base, 'github.git'), 'log', '--format=%s', 'main')).toBe('start');
  });

  it('says which other commits would go too', async () => {
    write('src/code.ts', 'two');
    git(root, 'commit', '--quiet', '-am', 'fix: code');
    expect((await publishState(root)).others).toEqual(['fix: code']);
  });

  it('is live when the site runs a version with the same rides', async () => {
    const first = git(root, 'rev-parse', 'HEAD');
    const says = (version?: string) =>
      vi
        .spyOn(globalThis, 'fetch')
        .mockImplementation(async () => Response.json({ status: 'ok', version }));
    says(first);
    expect(await liveState('https://example.com', root)).toBe('live');
    write('content/rides/fresh.mdx', ride('Fresh'));
    await publish(root);
    expect(await liveState('https://example.com', root)).toBe('waiting');
    says();
    expect(await liveState('https://example.com', root)).toBe('unknown');
    vi.restoreAllMocks();
  });
});

it('writes a commit message people can read', () => {
  expect(
    commitMessage([
      { slug: 'a', what: 'new' },
      { slug: 'b', what: 'removed' },
    ]),
  ).toBe('feat: add a, remove b on Life');
  expect(
    commitMessage([
      { slug: 'a', what: 'new' },
      { slug: 'b', what: 'moved' },
    ]),
  ).toBe('feat: add a on Life');
  expect(commitMessage([{ slug: 'b', what: 'moved' }])).toContain('new order');
  const many = ['a', 'b', 'c', 'd'].map((slug) => ({ slug, what: 'changed' as const }));
  expect(commitMessage(many)).toBe('feat: update 4 rides and trips on Life');
});
