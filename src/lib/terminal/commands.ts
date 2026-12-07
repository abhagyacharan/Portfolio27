import type { TerminalData } from './types';

/**
 * Every command, in the order `help` lists them and Tab completion offers them (PRD §5.3, minus
 * `photos/`). Two-word commands are typed as two words.
 */
export const COMMAND_NAMES = [
  'help',
  'ls',
  'open',
  'cat',
  'now',
  'whoami',
  'git log',
  'play',
  'stats',
  'contact',
  'clear',
  'exit',
] as const;

export type CommandName = (typeof COMMAND_NAMES)[number];

/** The section listing `ls projects` and `cat now` take (the only things those commands read). */
export const LS_TARGETS = ['projects'] as const;
export const CAT_TARGETS = ['now'] as const;

/** Names `open` takes: sections first, then project slugs, without duplicates. */
export function openTargets(data: Pick<TerminalData, 'sections' | 'projects'>): string[] {
  const names = [...data.sections.map((s) => s.name), ...data.projects.map((p) => p.slug)];
  return [...new Set(names)];
}

/**
 * What Tab completes after `command`: the argument names, or an empty list for a command that
 * takes none. `git` completes to `log`, the second word of `git log`.
 */
export function argumentsFor(
  command: string,
  data: Pick<TerminalData, 'sections' | 'projects'>,
): string[] {
  switch (command) {
    case 'open':
      return openTargets(data);
    case 'ls':
      return [...LS_TARGETS];
    case 'cat':
      return [...CAT_TARGETS];
    case 'git':
      return ['log'];
    default:
      return [];
  }
}

/** True for commands that take an argument (completion adds a space after them). */
export function takesArgument(command: string): boolean {
  return command === 'open' || command === 'ls' || command === 'cat';
}
