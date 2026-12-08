import { fillTemplate } from '@/lib/room/template';
import { COMMANDS, EDITORS, isCommandName, WRITERS, type CommandName } from './commands';
import { shellDate } from './date';
import { byteSize, columns, displayHref, humanSize } from './lines';
import {
  absolutePath,
  displayPath,
  HOME,
  listName,
  lookup,
  lookupTyped,
  resolvePath,
  sortedChildren,
  splitLast,
  START_STATE,
} from './path';
import { suggest } from './suggest';
import { lex } from './tokenize';
import type {
  FsDir,
  FsNode,
  ShellState,
  TerminalContext,
  TerminalData,
  TerminalEffect,
  TerminalLine,
  TerminalResult,
} from './types';

/** How many commits `git log` prints. */
export const GIT_LOG_COUNT = 5;

/** The prompt for working directory `cwd`: `guest@room:~/projects$`. */
export function promptText(ui: TerminalData['ui'], cwd: readonly string[]): string {
  return fillTemplate(ui.prompt, { user: ui.user, host: ui.host, path: displayPath(cwd) });
}

/** Size `ls -l` gives a folder, like a real one. */
const DIR_BYTES = 4096;

/** Everything a command can read. */
type Env = {
  data: TerminalData;
  room: boolean;
  state: ShellState;
  history: readonly string[];
  now: Date;
};

/** One command's result: `ok` is its exit status (false stops a `&&` chain). */
type Out = { lines: TerminalLine[]; effect: TerminalEffect | null; state: ShellState; ok: boolean };

const text = (lines: readonly string[]): TerminalLine[] => lines.map((line) => ({ text: line }));
const muted = (line: string): TerminalLine => ({ text: line, tone: 'muted' });
const error = (line: string): TerminalLine => ({ text: line, tone: 'error' });

function out(env: Env, lines: TerminalLine[], ok = true, effect: TerminalEffect | null = null) {
  return { lines, effect, state: env.state, ok } satisfies Out;
}

/** Splits `-la`, `--all` and operands. `--` ends the options; a lone `-` is an operand. */
function parseOptions(
  args: readonly string[],
  allowed: string,
  long: Record<string, string> = {},
): { flags: Set<string>; operands: string[] } | { bad: string } {
  const flags = new Set<string>();
  const operands: string[] = [];
  let done = false;
  for (const arg of args) {
    if (done || arg === '-' || !arg.startsWith('-')) {
      operands.push(arg);
    } else if (arg === '--') {
      done = true;
    } else if (arg.startsWith('--')) {
      const flag = long[arg];
      if (!flag) return { bad: arg.slice(2) };
      flags.add(flag);
    } else {
      for (const letter of arg.slice(1)) {
        if (!allowed.includes(letter)) return { bad: letter };
        flags.add(letter);
      }
    }
  }
  return { flags, operands };
}

function badOption(env: Env, command: string, option: string): Out {
  return out(env, [error(fillTemplate(env.data.messages.badOption, { command, option }))], false);
}

/** "did you mean: cd moves?" for a path that does not exist, when a sibling is close. */
function pathSuggestion(
  env: Env,
  command: string,
  arg: string,
  dirsOnly = false,
): TerminalLine | null {
  const { dir, base } = splitLast(arg.replace(/\/+$/, ''));
  if (base === '' || base === '.' || base === '..') return null;
  const parent = lookup(env.data.fs, resolvePath(env.state.cwd, dir === '' ? '.' : dir));
  if (!parent.ok || parent.node.kind !== 'dir') return null;
  const names = parent.node.children
    .filter((child) => !dirsOnly || child.kind === 'dir')
    .map((child) => child.name);
  const guess = suggest(base, names);
  if (!guess) return null;
  return muted(
    fillTemplate(env.data.messages.didYouMean, { suggestion: `${command} ${dir}${guess}` }),
  );
}

/** An error line plus a suggestion, when there is one. */
function withSuggestion(line: string, suggestion: TerminalLine | null): TerminalLine[] {
  return suggestion ? [error(line), suggestion] : [error(line)];
}

function permissions(node: FsNode): string {
  return node.kind === 'dir' ? 'dr-xr-xr-x' : '-r--r--r--';
}

/** The lines `ls` prints for one folder's entries. */
function listing(env: Env, dir: FsDir, long: boolean, all: boolean): TerminalLine[] {
  const entries: { node: FsNode; name: string }[] = sortedChildren(dir).map((node) => ({
    node,
    name: listName(node),
  }));
  if (all) entries.unshift({ node: dir, name: './' }, { node: dir, name: '../' });
  if (entries.length === 0) return [];
  if (!long) return text([entries.map((entry) => entry.name).join('  ')]);
  return longRows(env, entries);
}

function longRows(env: Env, entries: { node: FsNode; name: string }[]): TerminalLine[] {
  const sizes = entries.map(({ node }) =>
    humanSize(node.kind === 'dir' ? DIR_BYTES : byteSize(node.lines)),
  );
  const width = Math.max(...sizes.map((size) => size.length));
  return entries.map(({ node, name }, index) => ({
    text: `${permissions(node)}  ${env.data.ui.user}  ${sizes[index].padStart(width)}  ${name}`,
  }));
}

function ls(args: string[], env: Env): Out {
  const parsed = parseOptions(args, 'la', { '--all': 'a' });
  if ('bad' in parsed) return badOption(env, 'ls', parsed.bad);
  const long = parsed.flags.has('l');
  const all = parsed.flags.has('a');
  const operands = parsed.operands.length > 0 ? parsed.operands : ['.'];
  const { messages } = env.data;

  const errors: TerminalLine[] = [];
  const files: { node: FsNode; name: string }[] = [];
  const dirs: { node: FsDir; name: string }[] = [];
  for (const operand of operands) {
    const found = lookupTyped(env.data.fs, env.state.cwd, operand);
    if (!found.ok) {
      const line =
        found.reason === 'notDir'
          ? fillTemplate(messages.notDir, { command: 'ls', path: operand })
          : fillTemplate(messages.lsNoSuch, { path: operand });
      errors.push(
        ...withSuggestion(
          line,
          found.reason === 'missing' ? pathSuggestion(env, 'ls', operand) : null,
        ),
      );
    } else if (found.node.kind === 'dir') {
      dirs.push({ node: found.node, name: operand });
    } else {
      files.push({ node: found.node, name: operand });
    }
  }

  const groups: TerminalLine[][] = [];
  if (files.length > 0) {
    groups.push(long ? longRows(env, files) : text([files.map((file) => file.name).join('  ')]));
  }
  for (const { node, name } of dirs) {
    const lines = listing(env, node, long, all);
    groups.push(operands.length > 1 ? [{ text: `${name}:` }, ...lines] : lines);
  }
  const body = groups
    .filter((group) => group.length > 0)
    .flatMap((group, index) => (index === 0 ? group : [{ text: '' }, ...group]));
  return out(env, [...errors, ...body], errors.length === 0);
}

function cd(args: string[], env: Env): Out {
  const { messages } = env.data;
  if (args.length > 1) return out(env, [error(messages.cdTooMany)], false);
  const target = args[0] ?? '~';
  const { cwd, previous } = env.state;
  if (target === '-') {
    if (!previous) return out(env, [error(messages.cdNoPrevious)], false);
    return {
      lines: text([displayPath(previous)]),
      effect: null,
      state: { cwd: previous, previous: cwd },
      ok: true,
    };
  }
  const found = lookup(env.data.fs, resolvePath(cwd, target));
  if (!found.ok && found.reason === 'missing') {
    const line = fillTemplate(messages.cdNoSuch, { path: target });
    return out(env, withSuggestion(line, pathSuggestion(env, 'cd', target, true)), false);
  }
  if (!found.ok || found.node.kind !== 'dir') {
    return out(env, [error(fillTemplate(messages.cdNotDir, { path: target }))], false);
  }
  return { lines: [], effect: null, state: { cwd: found.path, previous: cwd }, ok: true };
}

function cat(args: string[], env: Env): Out {
  const { messages } = env.data;
  const parsed = parseOptions(args, '');
  if ('bad' in parsed) return badOption(env, 'cat', parsed.bad);
  if (parsed.operands.length === 0) {
    return out(env, [error(fillTemplate(messages.missingOperand, { command: 'cat' }))], false);
  }
  const lines: TerminalLine[] = [];
  let ok = true;
  for (const operand of parsed.operands) {
    const found = lookupTyped(env.data.fs, env.state.cwd, operand);
    const vars = { command: 'cat', path: operand };
    if (!found.ok) {
      ok = false;
      if (found.reason === 'notDir') lines.push(error(fillTemplate(messages.notDir, vars)));
      else {
        const line = fillTemplate(messages.noSuchFile, vars);
        lines.push(...withSuggestion(line, pathSuggestion(env, 'cat', operand)));
      }
    } else if (found.node.kind === 'dir') {
      ok = false;
      lines.push(error(fillTemplate(messages.isDir, vars)));
    } else if (found.node.binary) {
      ok = false;
      lines.push(error(fillTemplate(messages.binary, vars)));
    } else {
      lines.push(...found.node.lines);
    }
  }
  return out(env, lines, ok);
}

function open(args: string[], env: Env, command: string): Out {
  const { messages } = env.data;
  const [arg] = args;
  if (!arg) return out(env, [error(fillTemplate(messages.missingOperand, { command }))], false);
  const opening = muted(fillTemplate(messages.opening, { path: arg }));

  // An outside link the files print (contact.md, a project's links), typed as shown or in full.
  if (/^(https?:\/\/|mailto:)/i.test(arg) || arg.includes('.') || arg.includes('@')) {
    const href = env.data.links.find(
      (link) => link === arg || displayHref(link) === displayHref(arg),
    );
    if (href) return out(env, [opening], true, { type: 'external', href });
  }

  const found = lookupTyped(env.data.fs, env.state.cwd, arg);
  const vars = { command, path: arg };
  if (!found.ok) {
    if (found.reason === 'notDir')
      return out(env, [error(fillTemplate(messages.notDir, vars))], false);
    const line = fillTemplate(messages.noSuchFile, vars);
    return out(env, withSuggestion(line, pathSuggestion(env, command, arg)), false);
  }
  const target = found.node.open;
  if (!target) return out(env, [error(fillTemplate(messages.openNothing, vars))], false);
  const effect: TerminalEffect = target.newTab
    ? { type: 'external', href: target.href }
    : env.room && target.room
      ? { type: 'open', id: target.room }
      : { type: 'navigate', href: target.href };
  return out(env, [opening], true, effect);
}

/** `tree` lines under `dir`, and how many folders and files it holds. */
function drawTree(dir: FsDir, prefix: string, counts: { dirs: number; files: number }): string[] {
  const children = sortedChildren(dir);
  return children.flatMap((child, index) => {
    const last = index === children.length - 1;
    const line = `${prefix}${last ? '└── ' : '├── '}${child.name}`;
    if (child.kind !== 'dir') {
      counts.files++;
      return [line];
    }
    counts.dirs++;
    return [line, ...drawTree(child, `${prefix}${last ? '    ' : '│   '}`, counts)];
  });
}

function tree(args: string[], env: Env): Out {
  const { messages } = env.data;
  const parsed = parseOptions(args, '');
  if ('bad' in parsed) return badOption(env, 'tree', parsed.bad);
  const operand = parsed.operands[0] ?? '.';
  const found = lookupTyped(env.data.fs, env.state.cwd, operand);
  if (!found.ok || found.node.kind !== 'dir') {
    return out(env, [error(fillTemplate(messages.treeNoSuch, { path: operand }))], false);
  }
  const counts = { dirs: 0, files: 0 };
  const lines = drawTree(found.node, '', counts);
  const plural = (n: number, one: string, many: string) =>
    fillTemplate(n === 1 ? one : many, { n: String(n) });
  const summary = fillTemplate(messages.treeSummary, {
    dirs: plural(counts.dirs, messages.directory, messages.directories),
    files: plural(counts.files, messages.file, messages.files),
  });
  return out(env, text([operand, ...lines, '', summary]));
}

function echo(args: string[], env: Env): Out {
  const vars: Record<string, string> = {
    USER: env.data.ui.user,
    HOME: absolutePath(HOME),
    PWD: absolutePath(env.state.cwd),
    HOSTNAME: env.data.ui.host,
  };
  const words = args.map((arg) =>
    arg
      .replace(/^~(?=\/|$)/, absolutePath(HOME))
      .replace(/\$\{?(\w+)\}?/g, (_, name: string) => vars[name] ?? ''),
  );
  return out(env, text([words.join(' ')]));
}

function uname(args: string[], env: Env): Out {
  const parsed = parseOptions(args, 'a', { '--all': 'a' });
  if ('bad' in parsed) return badOption(env, 'uname', parsed.bad);
  return out(env, text([parsed.flags.has('a') ? env.data.uname.all : env.data.uname.short]));
}

function git(args: string[], env: Env): Out {
  const { messages, gitLog, fallbacks } = env.data;
  const [sub] = args;
  if (!sub) return out(env, [error(messages.gitUsage)], false);
  if (sub.toLowerCase() !== 'log') {
    return out(env, [error(fillTemplate(messages.gitUnknown, { sub }))], false);
  }
  if (gitLog.length === 0) return out(env, fallbacks.gitLog.map(muted));
  return out(
    env,
    gitLog.slice(0, GIT_LOG_COUNT).map((commit) => {
      const line = fillTemplate(messages.gitLine, {
        sha: commit.sha ?? '',
        repo: commit.repo,
        message: commit.message,
        when: commit.timeAgo,
      }).trim();
      return commit.url ? { text: line, href: commit.url } : { text: line };
    }),
  );
}

function play(env: Env): Out {
  const track = env.data.play;
  if (!track) return out(env, env.data.fallbacks.play.map(muted));
  const line = fillTemplate(env.data.messages.play, { title: track.title, artist: track.artist });
  return out(env, [track.href ? { text: line, href: track.href } : { text: line }]);
}

function man(args: string[], env: Env): Out {
  const { messages, commands } = env.data;
  const [name] = args;
  if (!name) return out(env, [error(messages.manWhat)], false);
  const entry = commands.find((command) => command.name === name.toLowerCase());
  if (!entry) return out(env, [error(fillTemplate(messages.manNone, { command: name }))], false);
  return out(env, text(messages.manPage.map((line) => fillTemplate(line, { ...entry }))));
}

function help(args: string[], env: Env): Out {
  if (args.length > 0) return man(args, env);
  return out(env, text(columns(env.data.commands.map((c) => [c.usage, c.text]))));
}

function history(env: Env): Out {
  const width = Math.max(5, String(env.history.length).length);
  return out(
    env,
    text(env.history.map((entry, index) => `${String(index + 1).padStart(width)}  ${entry}`)),
  );
}

type Handler = (args: string[], env: Env, name: CommandName) => Out;

const HANDLERS: Record<CommandName, Handler> = {
  ls: (args, env) => ls(args, env),
  cd: (args, env) => cd(args, env),
  pwd: (_, env) => out(env, text([absolutePath(env.state.cwd)])),
  cat: (args, env) => cat(args, env),
  open: (args, env, name) => open(args, env, name),
  'xdg-open': (args, env, name) => open(args, env, name),
  tree: (args, env) => tree(args, env),
  echo: (args, env) => echo(args, env),
  clear: (_, env) => out(env, [], true, { type: 'clear' }),
  history: (_, env) => history(env),
  whoami: (_, env) => out(env, text([env.data.ui.user])),
  date: (_, env) => out(env, text([shellDate(env.now, env.data.messages.date)])),
  uname: (args, env) => uname(args, env),
  git: (args, env) => git(args, env),
  play: (_, env) => play(env),
  man: (args, env) => man(args, env),
  help: (args, env) => help(args, env),
  exit: (_, env) => out(env, [], true, { type: 'close' }),
};

/** `rm -rf /` and friends: recursive removal of the root, home or everything. */
function removesEverything(args: readonly string[]): boolean {
  const recursive = args.some((arg) => /^-[a-zA-Z]*[rR]/.test(arg) || arg === '--recursive');
  return recursive && args.some((arg) => ['/', '/*', '~', '~/', '*', '.'].includes(arg));
}

/** Commands that are not in the list but deserve an answer. Null for anything else. */
function easterEgg(name: string, args: string[], env: Env): Out | null {
  const { eggs, messages, ui } = env.data;
  const fill = (lines: readonly string[]) =>
    lines.map((line) => muted(fillTemplate(line, { command: name, user: ui.user })));
  if (name === 'sudo') return out(env, fill(eggs.sudo), false);
  if (name === 'ssh') return out(env, fill(eggs.ssh), false);
  if (EDITORS.includes(name)) return out(env, fill(eggs.editor), false);
  if (WRITERS.includes(name)) {
    return out(env, [error(fillTemplate(messages.readOnly, { command: name }))], false);
  }
  if (name === 'rm') {
    if (removesEverything(args)) return out(env, fill(eggs.rmRoot), false);
    const path = args.find((arg) => !arg.startsWith('-')) ?? '';
    return out(env, [error(fillTemplate(messages.rmReadOnly, { path }))], false);
  }
  if (name === 'logout') return HANDLERS.exit(args, env, 'exit');
  return null;
}

function runOne(words: string[], env: Env): Out {
  const [raw, ...args] = words;
  const name = raw.toLowerCase();
  if (isCommandName(name)) return HANDLERS[name](args, env, name);
  const egg = easterEgg(name, args, env);
  if (egg) return egg;
  const lines = [error(fillTemplate(env.data.messages.notFound, { command: raw }))];
  const guess = suggest(name, COMMANDS);
  if (guess) {
    const suggestion = [guess, ...args].join(' ');
    lines.push(muted(fillTemplate(env.data.messages.didYouMean, { suggestion })));
  }
  return out(env, lines, false);
}

/**
 * Runs one command line and returns what to print, what to do next and the shell state after it.
 * Pure: the UI echoes the input, prints the lines, runs the effect and keeps the state. Commands
 * chain with `;`, `&&` and `||`; pipes and redirects answer that they are not available. Command
 * names are case-insensitive; paths match exactly, else ignoring case when that is unambiguous.
 */
export function run(input: string, data: TerminalData, context: TerminalContext): TerminalResult {
  let state: ShellState = context.state ?? START_STATE;
  const base = {
    data,
    room: context.room,
    history: context.history ?? [],
    now: context.now ?? new Date(),
  };
  const tokens = lex(input);
  if (tokens.length === 0) return { lines: [], effect: null, state };

  const pipe = tokens.find((token) => token.op && token.text === '|');
  if (pipe) return { lines: [error(data.messages.pipe)], effect: null, state };
  const redirect = tokens.findIndex((token) => token.op && token.text.startsWith('>'));
  if (redirect !== -1) {
    const path = tokens[redirect + 1]?.text ?? '';
    return { lines: [error(fillTemplate(data.messages.redirect, { path }))], effect: null, state };
  }

  // Split on ; && || and run each part, keeping the state between them.
  const segments: { words: string[]; joiner: string | null }[] = [{ words: [], joiner: null }];
  for (const token of tokens) {
    if (token.op) segments.push({ words: [], joiner: token.text });
    else segments[segments.length - 1].words.push(token.text);
  }

  let lines: TerminalLine[] = [];
  let effect: TerminalEffect | null = null;
  let lastOk = true;
  for (const { words, joiner } of segments) {
    if (words.length === 0) continue;
    if ((joiner === '&&' && !lastOk) || (joiner === '||' && lastOk)) continue;
    const result = runOne(words, { ...base, state });
    state = result.state;
    lastOk = result.ok;
    if (result.effect?.type === 'clear') {
      lines = [];
      effect = result.effect;
      continue;
    }
    lines.push(...result.lines);
    if (result.effect) {
      effect = result.effect;
      break;
    }
  }
  return { lines, effect, state };
}
