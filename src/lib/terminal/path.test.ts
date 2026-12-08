import { describe, expect, it } from 'vitest';
import { terminalFixture } from './fixture';
import {
  absolutePath,
  childNamed,
  displayPath,
  HOME,
  listName,
  lookup,
  lookupTyped,
  resolvePath,
  sortedChildren,
  splitLast,
} from './path';
import type { FsDir } from './types';

const { fs } = terminalFixture();
const home = [...HOME];
const projects = [...HOME, 'projects'];

describe('resolvePath', () => {
  it('resolves relative paths against the working directory', () => {
    expect(resolvePath(home, 'projects')).toEqual(projects);
    expect(resolvePath(home, 'moves/rides')).toEqual([...HOME, 'moves', 'rides']);
    expect(resolvePath(projects, 'mockr.md')).toEqual([...projects, 'mockr.md']);
  });

  it('handles . and .., stopping at /', () => {
    expect(resolvePath(projects, '.')).toEqual(projects);
    expect(resolvePath(projects, '..')).toEqual(home);
    expect(resolvePath(projects, '../..')).toEqual(['home']);
    expect(resolvePath(projects, '../../../../..')).toEqual([]);
    expect(resolvePath(projects, './../moves/./rides/..')).toEqual([...HOME, 'moves']);
  });

  it('handles ~ and absolute paths', () => {
    expect(resolvePath(projects, '~')).toEqual(home);
    expect(resolvePath(projects, '~/music')).toEqual([...HOME, 'music']);
    expect(resolvePath(projects, '/')).toEqual([]);
    expect(resolvePath(projects, '/home/guest/now.md')).toEqual([...HOME, 'now.md']);
  });

  it('ignores repeated and trailing slashes', () => {
    expect(resolvePath(home, 'projects//')).toEqual(projects);
    expect(resolvePath(home, '//home///guest')).toEqual(home);
  });

  it('treats ~ inside a name as a letter', () => {
    expect(resolvePath(home, '~x')).toEqual([...HOME, '~x']);
  });
});

describe('displayPath and absolutePath', () => {
  it('shows home as ~', () => {
    expect(displayPath(home)).toBe('~');
    expect(displayPath(projects)).toBe('~/projects');
    expect(displayPath([])).toBe('/');
    expect(displayPath(['home'])).toBe('/home');
  });

  it('prints the full path for pwd', () => {
    expect(absolutePath(projects)).toBe('/home/guest/projects');
    expect(absolutePath([])).toBe('/');
  });
});

describe('lookup', () => {
  it('finds folders and files', () => {
    const found = lookup(fs, projects);
    expect(found.ok && found.node.kind).toBe('dir');
    const file = lookup(fs, [...projects, 'mockr.md']);
    expect(file.ok && file.node.kind).toBe('file');
    expect(lookup(fs, []).ok).toBe(true);
  });

  it('reports missing names and paths through a file', () => {
    expect(lookup(fs, [...HOME, 'nope'])).toEqual({ ok: false, reason: 'missing' });
    expect(lookup(fs, [...HOME, 'about.md', 'x'])).toEqual({ ok: false, reason: 'notDir' });
  });

  it('matches case-insensitively when unambiguous and returns the real names', () => {
    const found = lookup(fs, ['HOME', 'Guest', 'Projects']);
    expect(found.ok && found.path).toEqual(projects);
  });
});

describe('childNamed', () => {
  const dir: FsDir = {
    kind: 'dir',
    name: 'd',
    children: [
      { kind: 'file', name: 'a.md', lines: [] },
      { kind: 'file', name: 'A.md', lines: [] },
      { kind: 'file', name: 'b.md', lines: [] },
    ],
  };

  it('prefers an exact match and refuses an ambiguous loose one', () => {
    expect(childNamed(dir, 'A.md')?.name).toBe('A.md');
    expect(childNamed(dir, 'B.MD')?.name).toBe('b.md');
    expect(childNamed({ ...dir, children: dir.children.slice(0, 2) }, 'a.MD')).toBeUndefined();
  });
});

describe('helpers', () => {
  it('splits a typed path at the last slash', () => {
    expect(splitLast('moves/ri')).toEqual({ dir: 'moves/', base: 'ri' });
    expect(splitLast('ri')).toEqual({ dir: '', base: 'ri' });
    expect(splitLast('/')).toEqual({ dir: '/', base: '' });
  });

  it('sorts children by name and marks folders', () => {
    const found = lookup(fs, home);
    if (!found.ok || found.node.kind !== 'dir') throw new Error('no home');
    expect(sortedChildren(found.node).map(listName)).toEqual([
      'about.md',
      'contact.md',
      'education.md',
      'moves/',
      'music/',
      'now.md',
      'projects/',
      'resume.pdf',
      'work.md',
    ]);
  });
});

describe('lookupTyped', () => {
  it('treats a trailing slash as a folder, like a shell', () => {
    expect(lookupTyped(fs, home, 'about.md').ok).toBe(true);
    expect(lookupTyped(fs, home, 'about.md/')).toEqual({ ok: false, reason: 'notDir' });
    expect(lookupTyped(fs, home, 'projects/').ok).toBe(true);
  });
});
