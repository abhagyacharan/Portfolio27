import 'server-only';
import { z } from 'zod';
import { COMMANDS } from '@/lib/terminal/commands';

const text = z.string().min(1);
const lines = z.array(text).min(1);

/** A content template that must contain each of `keys` as a `{key}` placeholder. */
const template = (...keys: string[]) =>
  keys.reduce(
    (schema, key) => schema.regex(new RegExp(`\\{${key}\\}`), `must contain {${key}}`),
    text,
  );

/**
 * Copy for the room terminal (content/terminal.json): its labels, the `help` and `man` lines, the
 * messages commands print, the easter eggs and the headings the virtual files are written with.
 * `{…}` placeholders are filled in by src/lib/terminal and src/room/terminal/data.ts.
 */
export const terminalSchema = z.object({
  /** The launcher button's text and accessible name. */
  button: text,
  /** The dialog's accessible name. */
  title: text,
  /** The dialog's description for screen readers (how to use it). */
  description: text,
  /** Accessible name of the command input. */
  inputLabel: text,
  /** Accessible name of the close button. */
  close: text,
  prompt: template('user', 'host', 'path'),
  user: text.regex(/^[a-z][a-z0-9-]*$/, 'a lower-case user name'),
  host: text.regex(/^[a-z][a-z0-9-]*$/, 'a lower-case host name'),
  /** `help` lists these in order; `man <name>` prints one. Every command needs one. */
  commands: z
    .array(z.object({ name: z.enum(COMMANDS), usage: text, text }))
    .refine(
      (list) => COMMANDS.every((name) => list.some((entry) => entry.name === name)),
      `needs an entry for every command: ${COMMANDS.join(', ')}`,
    ),
  /** `uname` and `uname -a`. */
  uname: z.object({ short: text, all: text }),
  messages: z.object({
    notFound: template('command'),
    didYouMean: template('suggestion'),
    noSuchFile: template('command', 'path'),
    lsNoSuch: template('path'),
    cdNoSuch: template('path'),
    cdNotDir: template('path'),
    cdTooMany: text,
    cdNoPrevious: text,
    notDir: template('command', 'path'),
    isDir: template('command', 'path'),
    badOption: template('command', 'option'),
    missingOperand: template('command'),
    binary: template('path'),
    opening: template('path'),
    openNothing: template('path'),
    manWhat: text,
    manNone: template('command'),
    manPage: lines,
    gitUsage: text,
    gitUnknown: template('sub'),
    gitLine: template('repo', 'message'),
    play: template('title', 'artist'),
    readOnly: template('command'),
    rmReadOnly: template('path'),
    redirect: template('path'),
    pipe: text,
    treeNoSuch: template('path'),
    treeSummary: template('dirs', 'files'),
    directory: template('n'),
    directories: template('n'),
    file: template('n'),
    files: template('n'),
    date: template('time'),
  }),
  /** Polite, harmless answers; `{user}` and `{command}` are filled in. */
  eggs: z.object({ sudo: lines, rmRoot: lines, editor: lines, ssh: lines }),
  /** Printed while a source has no data. */
  fallbacks: z.object({ gitLog: lines, play: lines }),
  /** Headings and templates of the virtual files. */
  files: z.object({
    work: z.object({
      heading: text,
      row: template('role', 'org'),
      dates: template('start', 'end'),
      present: text,
    }),
    education: z.object({
      heading: text,
      row: template('degree', 'school'),
      dates: template('start', 'end'),
    }),
    contact: z.object({ heading: text }),
    project: z.object({ meta: template('year', 'stack') }),
    ride: lines,
    onRepeat: z.object({ heading: text, row: template('title', 'artist') }),
    nowPlaying: z.object({
      playing: template('title', 'artist'),
      last: template('title', 'artist'),
    }),
    now: z.object({ heading: text, updated: template('date') }),
  }),
});

export type TerminalCopy = z.infer<typeof terminalSchema>;
