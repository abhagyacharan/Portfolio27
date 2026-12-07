import { fillTemplate } from '@/lib/room/template';
import { CAT_TARGETS, COMMAND_NAMES, LS_TARGETS, openTargets, type CommandName } from './commands';
import { columns } from './lines';
import { suggest } from './suggest';
import { normaliseName, tokenize } from './tokenize';
import type {
  TerminalContext,
  TerminalData,
  TerminalEffect,
  TerminalLine,
  TerminalResult,
} from './types';

/** How many commits `git log` prints. */
export const GIT_LOG_COUNT = 5;

const text = (lines: readonly string[]): TerminalLine[] => lines.map((line) => ({ text: line }));
const muted = (lines: readonly string[]): TerminalLine[] =>
  lines.map((line) => ({ text: line, tone: 'muted' as const }));
const print = (lines: TerminalLine[], effect: TerminalEffect | null = null): TerminalResult => ({
  lines,
  effect,
});

/** "command not found: x", plus "did you mean y?" when one is close. */
function unknown(command: string, guess: string | null, data: TerminalData): TerminalResult {
  const lines: TerminalLine[] = [
    { text: fillTemplate(data.messages.unknown, { command }), tone: 'error' },
  ];
  if (guess) {
    lines.push({ text: fillTemplate(data.messages.suggest, { suggestion: guess }), tone: 'muted' });
  }
  return print(lines);
}

/** "no such section or project: x", plus a suggestion among `candidates`. */
function notFound(
  name: string,
  candidates: readonly string[],
  prefix: string,
  data: TerminalData,
): TerminalResult {
  const lines: TerminalLine[] = [
    { text: fillTemplate(data.messages.notFound, { name }), tone: 'error' },
  ];
  const guess = suggest(name, candidates);
  if (guess) {
    lines.push({
      text: fillTemplate(data.messages.suggest, { suggestion: `${prefix} ${guess}` }),
      tone: 'muted',
    });
  }
  return print(lines);
}

/** The command the visitor probably meant by `tokens` (lower case), or null. */
function guessCommand(tokens: string[]): string | null {
  const [first = '', second] = tokens;
  // "git", "git lg": the first word of a two-word command is enough.
  const sameStart = COMMAND_NAMES.find(
    (name) => name.includes(' ') && name.split(' ')[0] === first,
  );
  if (sameStart) return sameStart;
  const single = COMMAND_NAMES.filter((name) => !name.includes(' '));
  const double = COMMAND_NAMES.filter((name) => name.includes(' '));
  return (second ? suggest(`${first} ${second}`, double) : null) ?? suggest(first, single);
}

function open(arg: string | undefined, data: TerminalData, context: TerminalContext) {
  if (!arg) return print([{ text: data.messages.openUsage, tone: 'muted' }]);
  const name = normaliseName(arg);
  const opening = muted([fillTemplate(data.messages.opening, { name })]);
  const section = data.sections.find((s) => s.name === name);
  if (section) {
    const effect: TerminalEffect =
      context.room && section.roomId
        ? { type: 'open', id: section.roomId }
        : { type: 'navigate', href: section.href };
    return print(opening, effect);
  }
  const project = data.projects.find((p) => p.slug === name);
  if (project) {
    return print(opening, {
      type: 'navigate',
      href: `/projects/${encodeURIComponent(project.slug)}`,
    });
  }
  return notFound(name, openTargets(data), 'open', data);
}

function ls(arg: string | undefined, data: TerminalData): TerminalResult {
  if (!arg) return print(text([data.sections.map((s) => `${s.name}/`).join('  ')]));
  const name = normaliseName(arg);
  if (name !== 'projects') {
    // Only projects/ has a listing; any other section is something to open.
    if (data.sections.some((s) => s.name === name)) {
      return print(muted([fillTemplate(data.messages.suggest, { suggestion: `open ${name}` })]));
    }
    return notFound(name, LS_TARGETS, 'ls', data);
  }
  if (data.projects.length === 0) return print(muted([data.messages.noProjects]));
  return print(text(columns(data.projects.map((p) => [p.slug, p.oneLiner]))));
}

function cat(arg: string | undefined, data: TerminalData): TerminalResult {
  if (!arg) return print([{ text: data.messages.catUsage, tone: 'muted' }]);
  const name = normaliseName(arg);
  if (name !== 'now') return notFound(name, CAT_TARGETS, 'cat', data);
  return print(text(data.now));
}

function gitLog(data: TerminalData): TerminalResult {
  if (data.gitLog.length === 0) return print(muted(data.fallbacks.gitLog));
  const commits = data.gitLog.slice(0, GIT_LOG_COUNT);
  const rows = columns(commits.map((c) => [c.repo, `${c.message}  ${c.timeAgo}`]));
  return print(
    rows.map((row, index) => {
      const url = commits[index].url;
      return url ? { text: row, href: url } : { text: row };
    }),
  );
}

function play(data: TerminalData): TerminalResult {
  const track = data.play;
  if (!track) return print(muted(data.fallbacks.play));
  const line = fillTemplate(data.messages.play, { title: track.title, artist: track.artist });
  return print([track.href ? { text: line, href: track.href } : { text: line }]);
}

function contact(data: TerminalData): TerminalResult {
  if (data.contact.length === 0) return print(muted(data.fallbacks.contact));
  const rows = columns(data.contact.map((link) => [link.label.toLowerCase(), link.text]));
  return print(rows.map((row, index) => ({ text: row, href: data.contact[index].href })));
}

type Handler = (args: string[], data: TerminalData, context: TerminalContext) => TerminalResult;

const HANDLERS: Record<CommandName, Handler> = {
  help: (_, data) => print(text(columns(data.help.map((line) => [line.usage, line.text])))),
  ls: ([arg], data) => ls(arg, data),
  open: ([arg], data, context) => open(arg, data, context),
  cat: ([arg], data) => cat(arg, data),
  now: (_, data) => print(text(data.now)),
  whoami: (_, data) => print(text(data.whoami)),
  'git log': (_, data) => gitLog(data),
  play: (_, data) => play(data),
  stats: (_, data) => print(data.stats.length > 0 ? text(data.stats) : muted(data.fallbacks.stats)),
  contact: (_, data) => contact(data),
  clear: () => print([], { type: 'clear' }),
  exit: () => print([], { type: 'close' }),
};

function isCommandName(value: string): value is CommandName {
  return (COMMAND_NAMES as readonly string[]).includes(value);
}

/**
 * Runs one command line and returns what to print and what to do next. Pure: the UI echoes the
 * input, prints the lines and runs the effect. Commands are case-insensitive; extra words after a
 * command that takes none are ignored.
 */
export function run(input: string, data: TerminalData, context: TerminalContext): TerminalResult {
  const tokens = tokenize(input);
  if (tokens.length === 0) return print([]);
  const words = tokens.map((token) => token.toLowerCase());
  const [first, second] = words;

  if (first === 'git') {
    return second === 'log'
      ? HANDLERS['git log'](tokens.slice(2), data, context)
      : unknown(second ? `git ${second}` : 'git', guessCommand(words), data);
  }
  if (isCommandName(first)) return HANDLERS[first](tokens.slice(1), data, context);
  return unknown(tokens[0], guessCommand(words), data);
}
