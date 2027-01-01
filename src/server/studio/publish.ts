import 'server-only';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { loadRides } from '@/content/loaders';
import { places } from './entries';

/** What the Studio publishes, and nothing else. */
const PATHS = ['content/rides', 'public/rides'];
const MAIN = 'main';

/** `moved`: nothing but its place on Life is different. */
export type Change = { slug: string; what: 'new' | 'changed' | 'moved' | 'removed' };
export type PublishState = {
  /** The branch this folder is on; publishing needs main. */
  branch: string;
  changes: Change[];
  /** Commits that have nothing to do with rides, but wait on main and would go out too. */
  others: string[];
};

const run = promisify(execFile);
async function git(root: string, ...args: string[]): Promise<string> {
  const { stdout } = await run('git', args, {
    cwd: root,
    windowsHide: true,
    maxBuffer: 16 * 1024 * 1024,
    // Never wait for a password in a terminal nobody sees.
    env: { ...process.env, GIT_TERMINAL_PROMPT: '0' },
  });
  return stdout.trim();
}

/** The files in a diff without context lines where only the `order` changed (or an empty line). */
function onlyMoved(diff: string): Set<string> {
  const files = diff.split(/^diff --git /m).slice(1);
  return new Set(
    files
      .filter((file) =>
        file
          .slice(file.indexOf('\n@@'))
          .split('\n')
          .every((line) => !/^[+-]/.test(line) || /^[+-](?:order: \d+)?$/.test(line)),
      )
      .map((file) => /^a\/(\S+)/.exec(file)?.[1] ?? ''),
  );
}

const names = (list: string) => list.split('\0').filter(Boolean);

/** The rides and trips that differ from what is on GitHub. */
export async function publishState(root = process.cwd()): Promise<PublishState> {
  const upstream = `origin/${MAIN}`;
  const [branch, tracked, untracked, onGithub, here, others, diff] = await Promise.all([
    git(root, 'branch', '--show-current'),
    git(root, 'diff', '--name-only', '-z', upstream, '--', ...PATHS),
    git(root, 'ls-files', '--others', '--exclude-standard', '-z', '--', ...PATHS),
    git(root, 'ls-tree', '-r', '--name-only', '-z', upstream, '--', PATHS[0]!),
    git(root, 'ls-files', '--cached', '--others', '--exclude-standard', '-z', '--', PATHS[0]!),
    git(root, 'log', '--format=%s', `${upstream}..HEAD`, '--', '.', ...PATHS.map((p) => `:!${p}`)),
    git(root, 'diff', '-U0', '--no-color', '--no-ext-diff', upstream, '--', PATHS[0]!),
  ]);
  const slugOf = (file: string) =>
    /^(?:content\/rides\/([^/]+)\.mdx|public\/rides\/([^/]+)\/)/.exec(file)?.slice(1).find(Boolean);
  const slugs = (list: string) =>
    new Set(
      names(list)
        .map(slugOf)
        .filter((slug) => slug !== undefined),
    );
  const deleted = slugs(await git(root, 'ls-files', '--deleted', '-z', '--', PATHS[0]!));
  const moved = onlyMoved(diff);
  const touched = [...names(tracked), ...names(untracked)];
  const before = slugs(onGithub);
  const now = slugs(here);
  const changes = [...new Set([...slugs(tracked), ...slugs(untracked)])].sort().map((slug) => {
    const isHere = now.has(slug) && !deleted.has(slug);
    const own = touched.filter((file) => slugOf(file) === slug);
    const what = !isHere
      ? 'removed'
      : !before.has(slug)
        ? 'new'
        : own.every((file) => moved.has(file))
          ? 'moved'
          : 'changed';
    return { slug, what } satisfies Change;
  });
  return { branch, changes, others: others.split('\n').filter(Boolean) };
}

export type Published = { ok: true; sent: boolean } | { ok: false; message: string };

const VERB = { new: 'add', changed: 'update', moved: 'move', removed: 'remove' } as const;

/** "feat: add goa-27, update medak-church on Life" */
export function commitMessage(all: Change[]): string {
  const changes = all.filter(({ what }) => what !== 'moved');
  if (changes.length === 0) return 'feat: put the rides and trips on Life in a new order';
  if (changes.length > 3) return `feat: update ${changes.length} rides and trips on Life`;
  return `feat: ${changes.map(({ slug, what }) => `${VERB[what]} ${slug}`).join(', ')} on Life`;
}

/** Commits the rides and trips to main and pushes it. GitHub and the server do the rest. */
export async function publish(root = process.cwd()): Promise<Published> {
  const branch = await git(root, 'branch', '--show-current');
  if (branch !== MAIN) {
    return {
      ok: false,
      message: `This project is on the branch "${branch || 'none'}". Switch it to main, then publish.`,
    };
  }
  try {
    await git(root, 'fetch', '--quiet', 'origin', MAIN);
  } catch {
    return { ok: false, message: 'GitHub could not be reached. Check the internet and try again.' };
  }
  const [ahead = 0, behind = 0] = (
    await git(root, 'rev-list', '--left-right', '--count', `HEAD...origin/${MAIN}`)
  )
    .split(/\s+/)
    .map(Number);
  if (behind > 0) {
    try {
      if (ahead > 0) throw new Error('both sides moved');
      await git(root, 'merge', '--quiet', '--ff-only', `origin/${MAIN}`);
    } catch {
      return {
        ok: false,
        message:
          'GitHub has changes that do not fit with the ones here. Nothing was sent. Ask Claude to bring main up to date.',
      };
    }
  }

  const { changes } = await publishState(root);
  if (changes.length === 0 && ahead === 0) return { ok: true, sent: false };
  try {
    loadRides(places(root).content);
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
  if (await git(root, 'status', '--porcelain', '--', ...PATHS)) {
    await git(root, 'add', '--all', '--', ...PATHS);
    // Only these folders, whatever else is being worked on here.
    await git(root, 'commit', '--quiet', '-m', commitMessage(changes), '--', ...PATHS);
  }
  try {
    await git(root, 'push', '--quiet', 'origin', MAIN);
  } catch {
    return {
      ok: false,
      message:
        'GitHub did not take it. Everything is saved here: check your sign-in to GitHub and try again.',
    };
  }
  return { ok: true, sent: true };
}

export type LiveState = 'live' | 'waiting' | 'unknown';

/** Whether the site shows the rides that are on GitHub, going by the version it says it runs. */
export async function liveState(siteUrl: string, root = process.cwd()): Promise<LiveState> {
  try {
    const response = await fetch(new URL('/api/health', siteUrl), {
      cache: 'no-store',
      signal: AbortSignal.timeout(5000),
    });
    const { version } = (await response.json()) as { version?: unknown };
    if (typeof version !== 'string' || !/^[0-9a-f]{40}$/.test(version)) return 'unknown';
    const different = await git(
      root,
      'diff',
      '--name-only',
      version,
      `origin/${MAIN}`,
      '--',
      ...PATHS,
    );
    return different === '' ? 'live' : 'waiting';
  } catch {
    return 'unknown';
  }
}
