import type { RoomObjectId } from '@/lib/room/ids';

/** A section of the site the terminal can list and open ("projects" at /projects). */
export type TerminalSection = {
  /** Lower-case name used in commands and printed by `ls` ("projects"). */
  name: string;
  /** The section page. */
  href: string;
  /** The room object whose panel shows this section, or null if it has none. */
  roomId: RoomObjectId | null;
};

export type TerminalProject = { slug: string; oneLiner: string };

/** One public commit for `git log`. Phase 4 fills these from GitHub. */
export type TerminalCommit = {
  repo: string;
  message: string;
  /** Already formatted ("3h ago"), so the client needs no clock or locale logic. */
  timeAgo: string;
  url?: string;
};

/** The track `play` prints. Phase 3: the first curated entry; phase 4: the current or last one. */
export type TerminalTrack = { title: string; artist: string; href?: string };

/** A contact line: the label column and the link it prints. */
export type TerminalLink = { label: string; href: string; text: string };

/** Words the terminal UI shows (content/pages.json `terminal`). */
export type TerminalUiCopy = {
  button: string;
  title: string;
  description: string;
  hint: string;
  prompt: string;
  inputLabel: string;
  close: string;
};

/** Templates and lines the commands print (content/pages.json `terminal`). */
export type TerminalMessages = {
  /** `{command}`: the first word typed. */
  unknown: string;
  /** `{suggestion}`: the closest command or name. */
  suggest: string;
  /** `{name}`: the section or project that does not exist. */
  notFound: string;
  openUsage: string;
  catUsage: string;
  /** `{name}`: the section or project being opened. */
  opening: string;
  /** `{title}`, `{artist}`. */
  play: string;
  noProjects: string;
};

export type TerminalFallbacks = {
  gitLog: string[];
  stats: string[];
  play: string[];
  contact: string[];
};

export type TerminalHelpLine = { usage: string; text: string };

/**
 * Everything the terminal needs, built on the server by `terminalData()` and passed to the client
 * as a plain serialisable prop.
 */
export type TerminalData = {
  ui: TerminalUiCopy;
  help: TerminalHelpLine[];
  messages: TerminalMessages;
  fallbacks: TerminalFallbacks;
  sections: TerminalSection[];
  projects: TerminalProject[];
  now: string[];
  whoami: string[];
  contact: TerminalLink[];
  play: TerminalTrack | null;
  /** Newest first. Empty until phase 4; `git log` prints the fallback then. */
  gitLog: TerminalCommit[];
  /** Moves totals, one line each. Empty until phase 4; `stats` prints the fallback then. */
  stats: string[];
};

/** One printed line. `href` makes it a link; `tone` dims it or marks it as an error. */
export type TerminalLine = { text: string; href?: string; tone?: 'muted' | 'error' };

/** What the UI should do after printing. Data, not side effects: the UI runs it. */
export type TerminalEffect =
  | { type: 'open'; id: RoomObjectId }
  | { type: 'navigate'; href: string }
  | { type: 'clear' }
  | { type: 'close' };

export type TerminalResult = { lines: TerminalLine[]; effect: TerminalEffect | null };

export type TerminalContext = {
  /** The live room is on this page, so sections open its panels instead of navigating. */
  room: boolean;
};
