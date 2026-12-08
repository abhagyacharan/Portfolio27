import type { FsDir, FsNode } from './types';

/** The visitor's home folder, `/home/guest`, shown as `~`. */
export const HOME: readonly string[] = ['home', 'guest'];

/** The start state: in the home folder, with no previous folder for `cd -`. */
export const START_STATE = { cwd: HOME, previous: null } as const;

/**
 * Resolves a path typed at the prompt against `cwd` to segments from `/`. Handles absolute paths,
 * `~` and `~/…`, `.`, `..` (which stops at `/`), repeated and trailing slashes. Purely lexical:
 * it does not check that anything exists.
 */
export function resolvePath(cwd: readonly string[], input: string): string[] {
  let base: string[];
  let rest: string;
  if (input === '~' || input.startsWith('~/')) {
    base = [...HOME];
    rest = input.slice(1);
  } else if (input.startsWith('/')) {
    base = [];
    rest = input;
  } else {
    base = [...cwd];
    rest = input;
  }
  for (const part of rest.split('/')) {
    if (part === '' || part === '.') continue;
    if (part === '..') base.pop();
    else base.push(part);
  }
  return base;
}

function startsWith(path: readonly string[], prefix: readonly string[]): boolean {
  return prefix.length <= path.length && prefix.every((part, i) => path[i] === part);
}

/** The path as the prompt shows it: `~`, `~/projects`, `/`, `/home`. */
export function displayPath(path: readonly string[]): string {
  if (startsWith(path, HOME)) {
    const rest = path.slice(HOME.length);
    return rest.length === 0 ? '~' : `~/${rest.join('/')}`;
  }
  return `/${path.join('/')}`;
}

/** The path as `pwd` prints it: `/home/guest/projects`. */
export function absolutePath(path: readonly string[]): string {
  return `/${path.join('/')}`;
}

/**
 * The child called `name`: an exact match, else the only one that matches ignoring case (phone
 * keyboards capitalise; "Projects" still finds projects/).
 */
export function childNamed(dir: FsDir, name: string): FsNode | undefined {
  const exact = dir.children.find((child) => child.name === name);
  if (exact) return exact;
  const lower = name.toLowerCase();
  const loose = dir.children.filter((child) => child.name.toLowerCase() === lower);
  return loose.length === 1 ? loose[0] : undefined;
}

/**
 * Finds the node at `path`. `path` comes back with the real names' case. `notDir` means a part
 * before the last one is a file (`about.md/x`); `missing` means a name does not exist.
 */
export type Lookup =
  { ok: true; node: FsNode; path: string[] } | { ok: false; reason: 'missing' | 'notDir' };

export function lookup(root: FsDir, path: readonly string[]): Lookup {
  let node: FsNode = root;
  const real: string[] = [];
  for (const part of path) {
    if (node.kind !== 'dir') return { ok: false, reason: 'notDir' };
    const next = childNamed(node, part);
    if (!next) return { ok: false, reason: 'missing' };
    node = next;
    real.push(next.name);
  }
  return { ok: true, node, path: real };
}

/**
 * Looks up a path as typed at the prompt. Like a shell, a trailing slash means "this is a
 * folder": `about.md/` on a file fails with `notDir`.
 */
export function lookupTyped(root: FsDir, cwd: readonly string[], input: string): Lookup {
  const found = lookup(root, resolvePath(cwd, input));
  if (found.ok && found.node.kind !== 'dir' && input.endsWith('/')) {
    return { ok: false, reason: 'notDir' };
  }
  return found;
}

/** Splits a typed path at its last slash: `moves/ri` gives `moves/` and `ri`. */
export function splitLast(input: string): { dir: string; base: string } {
  const index = input.lastIndexOf('/');
  return { dir: input.slice(0, index + 1), base: input.slice(index + 1) };
}

/** Children sorted the way `ls` prints them (by name, code-point order like `LC_ALL=C`). */
export function sortedChildren(dir: FsDir): FsNode[] {
  return [...dir.children].sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
}

/** A node's name as a listing shows it: folders get a trailing slash. */
export function listName(node: FsNode): string {
  return node.kind === 'dir' ? `${node.name}/` : node.name;
}
