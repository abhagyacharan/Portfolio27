/**
 * Every command the terminal runs, in the order `help` lists them (spec §3.8). Each needs a line
 * in content/terminal.json `commands` (the schema checks it).
 */
export const COMMANDS = [
  'ls',
  'cd',
  'pwd',
  'cat',
  'open',
  'xdg-open',
  'tree',
  'echo',
  'clear',
  'history',
  'whoami',
  'date',
  'uname',
  'git',
  'play',
  'man',
  'help',
  'exit',
] as const;

export type CommandName = (typeof COMMANDS)[number];

/** Commands whose arguments are paths (Tab completes files and folders after them). */
export const PATH_COMMANDS: readonly string[] = ['ls', 'cd', 'cat', 'open', 'xdg-open', 'tree'];

/** Of those, the ones that only take folders (Tab offers folders only). */
export const DIR_COMMANDS: readonly string[] = ['cd', 'tree'];

/** Commands whose argument is a command name. */
export const COMMAND_ARG_COMMANDS: readonly string[] = ['man', 'help'];

/** Subcommands Tab offers after `git`. */
export const GIT_SUBCOMMANDS: readonly string[] = ['log'];

/** Editors: there is nothing to edit (read-only), so they answer politely. */
export const EDITORS: readonly string[] = ['vim', 'vi', 'nvim', 'nano', 'emacs'];

/** Commands that would write: they answer "Read-only file system". */
export const WRITERS: readonly string[] = ['touch', 'mkdir', 'rmdir', 'mv', 'cp'];

export function isCommandName(value: string): value is CommandName {
  return (COMMANDS as readonly string[]).includes(value);
}
