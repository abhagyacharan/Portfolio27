import type { RoomObjectId } from '@/lib/room/ids';

/** One printed line. `href` makes it a link; `tone` dims it or marks it as an error. */
export type TerminalLine = { text: string; href?: string; tone?: 'muted' | 'error' };

/**
 * What `open` does with a file or folder: open the room panel `room` when the room is on the page,
 * otherwise go to `href`. `newTab` opens `href` in a new tab instead (the résumé).
 */
export type OpenTarget = { room: RoomObjectId | null; href: string; newTab?: boolean };

/** A read-only file in the terminal's virtual tree. Its contents are printed lines. */
export type FsFile = {
  kind: 'file';
  name: string;
  lines: TerminalLine[];
  open?: OpenTarget;
  /** Not text (the résumé PDF): `cat` refuses it, `open` opens it. */
  binary?: boolean;
};

/** A folder. Children keep the order they were built in; `ls` and `tree` sort by name. */
export type FsDir = { kind: 'dir'; name: string; children: FsNode[]; open?: OpenTarget };

export type FsNode = FsFile | FsDir;

/** One public commit for `git log`. */
export type TerminalCommit = {
  /** Short hash, when the commit URL has one. */
  sha?: string;
  repo: string;
  message: string;
  /** Already formatted ("3h ago"), so the client needs no clock or locale logic. */
  timeAgo: string;
  url?: string;
};

/** The track `play` prints: the live one, else the first curated entry. */
export type TerminalTrack = { title: string; artist: string; href?: string };

/** A command's line in `help` and its `man` page. */
export type TerminalCommandHelp = { name: string; usage: string; text: string };

/** Words the terminal UI shows (content/terminal.json). */
export type TerminalUiCopy = {
  button: string;
  title: string;
  description: string;
  inputLabel: string;
  close: string;
  /** `{user}@{host}:{path}$`. */
  prompt: string;
  user: string;
  host: string;
};

/** Templates the commands print (content/terminal.json `messages`). `{…}` are filled in by run(). */
export type TerminalMessages = {
  notFound: string;
  didYouMean: string;
  noSuchFile: string;
  lsNoSuch: string;
  cdNoSuch: string;
  cdNotDir: string;
  cdTooMany: string;
  cdNoPrevious: string;
  notDir: string;
  isDir: string;
  badOption: string;
  missingOperand: string;
  binary: string;
  opening: string;
  openNothing: string;
  manWhat: string;
  manNone: string;
  /** A `man` page, one line each: `{name}`, `{usage}`, `{text}`. */
  manPage: string[];
  gitUsage: string;
  gitUnknown: string;
  gitLine: string;
  play: string;
  readOnly: string;
  rmReadOnly: string;
  redirect: string;
  pipe: string;
  treeNoSuch: string;
  treeSummary: string;
  directory: string;
  directories: string;
  file: string;
  files: string;
  date: string;
};

/** Harmless answers to commands that would change things (content/terminal.json `eggs`). */
export type TerminalEggs = {
  sudo: string[];
  rmRoot: string[];
  editor: string[];
  ssh: string[];
};

/**
 * Everything the terminal needs, built on the server by `terminalData()` and passed to the client
 * as a plain serialisable prop.
 */
export type TerminalData = {
  ui: TerminalUiCopy;
  /** In the order `help` lists them. */
  commands: TerminalCommandHelp[];
  messages: TerminalMessages;
  eggs: TerminalEggs;
  fallbacks: { gitLog: string[]; play: string[] };
  uname: { short: string; all: string };
  /** The whole tree from `/`; the visitor's home is HOME (src/lib/terminal/path.ts). */
  fs: FsDir;
  /** Outside links `open <url>` may open: the ones the files print. Nothing else opens. */
  links: string[];
  play: TerminalTrack | null;
  /** Newest first. Empty without GitHub; `git log` prints the fallback then. */
  gitLog: TerminalCommit[];
};

/** Where the visitor is: the working directory and the one before it (for `cd -`). */
export type ShellState = { cwd: readonly string[]; previous: readonly string[] | null };

/** What the UI should do after printing. Data, not side effects: the UI runs it. */
export type TerminalEffect =
  | { type: 'open'; id: RoomObjectId }
  | { type: 'navigate'; href: string }
  | { type: 'external'; href: string }
  | { type: 'clear' }
  | { type: 'close' };

/**
 * What one command line printed, what to do next and the shell state after it. With a `clear`
 * effect, `lines` are what came after the clear (`clear; ls`), and the screen shows only those.
 */
export type TerminalResult = {
  lines: TerminalLine[];
  effect: TerminalEffect | null;
  state: ShellState;
};

export type TerminalContext = {
  /** The live room is on this page, so files and folders open its panels instead of navigating. */
  room: boolean;
  /** Defaults to the home folder. */
  state?: ShellState;
  /** Past commands, oldest first, for `history`. */
  history?: readonly string[];
  /** The time `date` prints; defaults to now. */
  now?: Date;
};
