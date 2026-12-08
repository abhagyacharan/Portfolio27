import {
  COMMAND_ARG_COMMANDS,
  COMMANDS,
  DIR_COMMANDS,
  GIT_SUBCOMMANDS,
  PATH_COMMANDS,
} from './commands';
import { listName, lookup, resolvePath, sortedChildren, splitLast } from './path';
import type { FsDir, FsNode } from './types';

/**
 * What Tab does: `value` replaces the input; `options` lists the matches when there is more than
 * one (the UI prints them). With no match, `value` is the input unchanged and `options` is empty.
 */
export type Completion = { value: string; options: string[] };

/** The longest start every word shares ("clear", "cat" → "c"). */
export function commonPrefix(words: readonly string[]): string {
  if (words.length === 0) return '';
  let prefix = words[0];
  for (const word of words.slice(1)) {
    let i = 0;
    while (i < prefix.length && i < word.length && prefix[i] === word[i]) i++;
    prefix = prefix.slice(0, i);
  }
  return prefix;
}

/** Matches for `typed` among `words`: exact-case starts, else starts ignoring case. */
function pick(typed: string, words: readonly string[]): string[] {
  const exact = words.filter((word) => word.startsWith(typed));
  if (exact.length > 0) return exact;
  const lower = typed.toLowerCase();
  return words.filter((word) => word.toLowerCase().startsWith(lower));
}

/**
 * Completes the word `typed` from `words`: one match fills it (plus `suffix(match)`), several
 * fill as far as they agree and are listed.
 */
function fill(
  typed: string,
  words: readonly string[],
  suffix: (match: string) => string,
  shown: (match: string) => string = (match) => match,
): { word: string; options: string[] } | null {
  const matches = pick(typed, words);
  if (matches.length === 0) return null;
  if (matches.length === 1) return { word: matches[0] + suffix(matches[0]), options: [] };
  const prefix = commonPrefix(matches);
  return { word: prefix.length > typed.length ? prefix : typed, options: matches.map(shown) };
}

/** Completes a path relative to `cwd`; folders get a trailing slash, files a space. */
function completePath(
  typed: string,
  root: FsDir,
  cwd: readonly string[],
  dirsOnly: boolean,
): { word: string; options: string[] } | null {
  if (typed === '~' || typed === '..' || typed === '.') return { word: `${typed}/`, options: [] };
  const { dir, base } = splitLast(typed);
  const found = lookup(root, resolvePath(cwd, dir === '' ? '.' : dir));
  if (!found.ok || found.node.kind !== 'dir') return null;
  const children = sortedChildren(found.node).filter((child) => !dirsOnly || child.kind === 'dir');
  const byName = new Map<string, FsNode>(children.map((child) => [child.name, child]));
  const result = fill(
    base,
    children.map((child) => child.name),
    (match) => (byName.get(match)?.kind === 'dir' ? '/' : ' '),
    (match) => {
      const node = byName.get(match);
      return node ? listName(node) : match;
    },
  );
  return result ? { word: dir + result.word, options: result.options } : null;
}

/**
 * Tab completion. The first word completes from the commands; after `ls`, `cd`, `cat`, `open`,
 * `xdg-open` and `tree` the word being typed completes as a path relative to `cwd` (`cd` and
 * `tree` offer folders only); after `man` and `help` a command; after `git`, `log`.
 */
export function complete(input: string, data: { fs: FsDir }, cwd: readonly string[]): Completion {
  const unchanged: Completion = { value: input, options: [] };
  const words = input.trimStart().split(/\s+/);
  const typed = /\s$/.test(input) ? '' : (words[words.length - 1] ?? '');
  const before = input.slice(0, input.length - typed.length);
  // 0 while the command itself is being typed ("cd" vs "cd " or "cd mo").
  const argIndex = words.length - 1;

  let result: { word: string; options: string[] } | null = null;
  if (argIndex === 0) {
    if (typed === '') return unchanged;
    result = fill(typed, COMMANDS, () => ' ');
  } else {
    const command = words[0].toLowerCase();
    if (PATH_COMMANDS.includes(command)) {
      if (typed.startsWith('-')) return unchanged;
      result = completePath(typed, data.fs, cwd, DIR_COMMANDS.includes(command));
    } else if (COMMAND_ARG_COMMANDS.includes(command) && argIndex === 1) {
      result = fill(typed, COMMANDS, () => '');
    } else if (command === 'git' && argIndex === 1) {
      result = fill(typed, GIT_SUBCOMMANDS, () => ' ');
    }
  }
  if (!result) return unchanged;
  return { value: before + result.word, options: result.options };
}
