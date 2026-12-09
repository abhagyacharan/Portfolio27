import { describe, expect, it } from 'vitest';
import { terminalFixture } from './fixture';
import { HOME } from './path';
import { GIT_LOG_COUNT, promptText, run } from './run';
import type { ShellState, TerminalCommit, TerminalContext, TerminalData } from './types';

const data = terminalFixture();
const home: ShellState = { cwd: HOME, previous: null };
const at = (...path: string[]): ShellState => ({ cwd: [...HOME, ...path], previous: null });

function sh(input: string, context: Partial<TerminalContext> = {}, d: TerminalData = data) {
  return run(input, d, { room: true, ...context });
}
const texts = (input: string, context: Partial<TerminalContext> = {}, d = data) =>
  sh(input, context, d).lines.map((line) => line.text);

describe('run: basics', () => {
  it('prints nothing for blank input and keeps the state', () => {
    expect(sh('   ')).toEqual({ lines: [], effect: null, state: home });
  });

  it('starts in the home folder', () => {
    expect(texts('pwd')).toEqual(['/home/guest']);
  });

  it('takes command names in any case', () => {
    expect(texts('PWD')).toEqual(['/home/guest']);
  });

  it('answers an unknown command like a shell, with a suggestion that keeps the arguments', () => {
    expect(sh('foo').lines).toEqual([{ text: 'command not found: foo', tone: 'error' }]);
    expect(sh('sl moves').lines).toEqual([
      { text: 'command not found: sl', tone: 'error' },
      { text: 'did you mean: ls moves?', tone: 'muted' },
    ]);
    expect(texts('cta about.md')).toEqual([
      'command not found: cta',
      'did you mean: cat about.md?',
    ]);
  });

  it('builds the prompt from the working directory', () => {
    expect(promptText(data.ui, HOME)).toBe('guest@room:~$');
    expect(promptText(data.ui, [...HOME, 'projects'])).toBe('guest@room:~/projects$');
    expect(promptText(data.ui, [])).toBe('guest@room:/$');
  });
});

describe('run: ls', () => {
  it('lists the working directory, folders with a slash, sorted', () => {
    expect(texts('ls')).toEqual([
      'about.md  contact.md  education.md  moves/  music/  now.md  projects/  resume.pdf  work.md',
    ]);
    expect(texts('ls', { state: at('projects') })).toEqual(['calorease.md  mockr.md']);
  });

  it('lists a path, relative or absolute', () => {
    expect(texts('ls moves')).toEqual(['rides/  strava.txt']);
    expect(texts('ls ~/moves/rides')).toEqual(['srisailam.md']);
    expect(texts('ls /')).toEqual(['home/']);
    expect(texts('ls ..', { state: at('moves') })).toEqual(texts('ls'));
  });

  it('-a adds . and ..', () => {
    expect(texts('ls -a moves')).toEqual(['./  ../  rides/  strava.txt']);
    expect(texts('ls --all moves')).toEqual(['./  ../  rides/  strava.txt']);
  });

  it('-l prints permissions, owner and size; -la combines', () => {
    const rows = texts('ls -l moves');
    expect(rows).toHaveLength(2);
    expect(rows[0]).toMatch(/^dr-xr-xr-x {2}guest {2}4\.0K {2}rides\/$/);
    expect(rows[1]).toMatch(/^-r--r--r-- {2}guest {2}\s*\d+ {2}strava\.txt$/);
    expect(texts('ls -la moves')).toHaveLength(4);
    expect(texts('ls -l -a moves')).toEqual(texts('ls -la moves'));
  });

  it('lists a file by the name given', () => {
    expect(texts('ls about.md')).toEqual(['about.md']);
    expect(texts('ls -l about.md')[0]).toMatch(/^-r--r--r-- {2}guest {2}\d+ {2}about\.md$/);
  });

  it('lists several paths: errors, then files, then each folder under its name', () => {
    expect(texts('ls nope about.md moves music')).toEqual([
      "ls: cannot access 'nope': No such file or directory",
      'about.md',
      '',
      'moves:',
      'rides/  strava.txt',
      '',
      'music:',
      'now-playing.txt  on-repeat.md',
    ]);
  });

  it('errors like ls for a missing path, with a suggestion', () => {
    expect(sh('ls projcts').lines).toEqual([
      { text: "ls: cannot access 'projcts': No such file or directory", tone: 'error' },
      { text: 'did you mean: ls projects?', tone: 'muted' },
    ]);
    expect(texts('ls zzzzzz')).toEqual(["ls: cannot access 'zzzzzz': No such file or directory"]);
    expect(texts('ls about.md/x')).toEqual(['ls: about.md/x: Not a directory']);
    expect(texts('ls about.md/')).toEqual(['ls: about.md/: Not a directory']);
  });

  it('rejects unknown options', () => {
    expect(texts('ls -z')).toEqual(["ls: invalid option -- 'z'"]);
    expect(texts('ls --nope')).toEqual(["ls: invalid option -- 'nope'"]);
  });

  it('finds names ignoring case', () => {
    expect(texts('ls Projects')).toEqual(['calorease.md  mockr.md']);
  });
});

describe('run: cd and pwd', () => {
  it('changes folder and remembers the previous one', () => {
    const result = sh('cd projects');
    expect(result.lines).toEqual([]);
    expect(result.state).toEqual({ cwd: [...HOME, 'projects'], previous: HOME });
    expect(texts('pwd', { state: result.state })).toEqual(['/home/guest/projects']);
  });

  it('goes home with no argument or ~', () => {
    expect(sh('cd', { state: at('moves', 'rides') }).state.cwd).toEqual(HOME);
    expect(sh('cd ~', { state: at('moves') }).state.cwd).toEqual(HOME);
  });

  it('handles .., absolute paths and nested paths', () => {
    expect(sh('cd ..', { state: at('moves', 'rides') }).state.cwd).toEqual([...HOME, 'moves']);
    expect(sh('cd /').state.cwd).toEqual([]);
    expect(sh('cd ../..').state.cwd).toEqual([]);
    expect(sh('cd moves/rides').state.cwd).toEqual([...HOME, 'moves', 'rides']);
    expect(sh('cd /home/guest/music').state.cwd).toEqual([...HOME, 'music']);
  });

  it('uses the real case of the folder name', () => {
    expect(sh('cd PROJECTS').state.cwd).toEqual([...HOME, 'projects']);
  });

  it('cd - goes back and prints where', () => {
    const first = sh('cd projects');
    const back = sh('cd -', { state: first.state });
    expect(back.lines.map((l) => l.text)).toEqual(['~']);
    expect(back.state).toEqual({ cwd: HOME, previous: [...HOME, 'projects'] });
    expect(sh('cd -', { state: back.state }).state.cwd).toEqual([...HOME, 'projects']);
    expect(texts('cd -')).toEqual(['cd: OLDPWD not set']);
  });

  it('refuses a file: not a directory', () => {
    const result = sh('cd about.md');
    expect(result.lines).toEqual([{ text: 'cd: not a directory: about.md', tone: 'error' }]);
    expect(result.state).toEqual(home);
    expect(texts('cd about.md/x')).toEqual(['cd: not a directory: about.md/x']);
  });

  it('errors for a missing folder and suggests a close folder only', () => {
    expect(sh('cd mvoes').lines).toEqual([
      { text: 'cd: no such file or directory: mvoes', tone: 'error' },
      { text: 'did you mean: cd moves?', tone: 'muted' },
    ]);
    expect(texts('cd moves/ridse')).toEqual([
      'cd: no such file or directory: moves/ridse',
      'did you mean: cd moves/rides?',
    ]);
    // about.md is a file: no suggestion to cd into it.
    expect(texts('cd abot')).toEqual(['cd: no such file or directory: abot']);
  });

  it('takes one argument', () => {
    expect(texts('cd a b')).toEqual(['cd: too many arguments']);
  });
});

describe('run: cat', () => {
  it('prints a file', () => {
    expect(texts('cat work.md')).toEqual([
      '# Work',
      '',
      'Analyst, Engine Co',
      '2024-01 – now',
      'Wrote programs.',
    ]);
    expect(texts('cat mockr.md', { state: at('projects') })[0]).toBe('# Mockr');
    expect(texts('cat ~/now.md')[0]).toBe('# Now');
  });

  it('prints several files one after the other', () => {
    expect(texts('cat music/now-playing.txt moves/strava.txt')).toEqual([
      'now playing: Song by Band',
      'run  15.2 km this year',
      'Powered by Strava',
    ]);
  });

  it('keeps links on lines', () => {
    expect(sh('cat contact.md').lines).toContainEqual({
      text: 'github  github.com/ada',
      href: 'https://github.com/ada',
    });
  });

  it('errors like cat', () => {
    expect(sh('cat projects').lines).toEqual([
      { text: 'cat: projects: Is a directory', tone: 'error' },
    ]);
    expect(texts('cat qqqq.txt')).toEqual(['cat: qqqq.txt: No such file or directory']);
    expect(texts('cat about.md/x')).toEqual(['cat: about.md/x: Not a directory']);
    expect(texts('cat about.md/')).toEqual(['cat: about.md/: Not a directory']);
    expect(texts('cat')).toEqual(['cat: missing operand']);
    expect(texts('cat -n about.md')).toEqual(["cat: invalid option -- 'n'"]);
    expect(texts('cat resume.pdf')).toEqual(['cat: resume.pdf: binary file']);
  });

  it('suggests a close name for a missing file', () => {
    expect(texts('cat abuot.md')).toEqual([
      'cat: abuot.md: No such file or directory',
      'did you mean: cat about.md?',
    ]);
    expect(texts('cat about')).toEqual([
      'cat: about: No such file or directory',
      'did you mean: cat about.md?',
    ]);
    expect(texts('cat projects/mokcr.md')).toEqual([
      'cat: projects/mokcr.md: No such file or directory',
      'did you mean: cat projects/mockr.md?',
    ]);
  });

  it('prints the good files and the errors, in order', () => {
    expect(texts('cat music/now-playing.txt nope')).toEqual([
      'now playing: Song by Band',
      'cat: nope: No such file or directory',
    ]);
  });
});

describe('run: open and xdg-open', () => {
  it('opens a folder’s room panel in the room', () => {
    expect(sh('open projects')).toMatchObject({
      lines: [{ text: 'opening projects…', tone: 'muted' }],
      effect: { type: 'open', id: 'desk' },
    });
    expect(sh('open .', { state: at('moves') }).effect).toEqual({ type: 'open', id: 'bike' });
    expect(sh('open ~').effect).toEqual({ type: 'open', id: 'shelf' });
    expect(sh('open now.md').effect).toEqual({ type: 'open', id: 'corkboard' });
    expect(sh('xdg-open music').effect).toEqual({ type: 'open', id: 'records' });
  });

  it('goes to the page outside the room', () => {
    expect(sh('open projects', { room: false }).effect).toEqual({
      type: 'navigate',
      href: '/projects',
    });
  });

  it('opens a project or ride file as its page', () => {
    expect(sh('open projects/mockr.md').effect).toEqual({
      type: 'navigate',
      href: '/projects/mockr',
    });
    expect(sh('open moves/rides/srisailam.md').effect).toEqual({
      type: 'navigate',
      href: '/moves/srisailam',
    });
  });

  it('opens the resume and known links in a new tab', () => {
    expect(sh('open resume.pdf').effect).toEqual({ type: 'external', href: '/resume.pdf' });
    expect(sh('open github.com/ada').effect).toEqual({
      type: 'external',
      href: 'https://github.com/ada',
    });
    expect(sh('open https://github.com/ada/').effect).toEqual({
      type: 'external',
      href: 'https://github.com/ada',
    });
    expect(sh('open ada@example.com').effect).toEqual({
      type: 'external',
      href: 'mailto:ada@example.com',
    });
  });

  it('never opens an unknown link', () => {
    const result = sh('open https://evil.example.com');
    expect(result.effect).toBeNull();
    expect(result.lines[0]).toMatchObject({ tone: 'error' });
  });

  it('errors for a missing path, with a suggestion, and for things with nothing to open', () => {
    expect(texts('open projcts')).toEqual([
      'open: projcts: No such file or directory',
      'did you mean: open projects?',
    ]);
    expect(texts('xdg-open nope')).toEqual(['xdg-open: nope: No such file or directory']);
    expect(texts('open /')).toEqual(['open: /: nothing opens this']);
    expect(texts('open')).toEqual(['open: missing operand']);
    expect(texts('open about.md/x')).toEqual(['open: about.md/x: Not a directory']);
  });
});

describe('run: tree', () => {
  it('draws a folder as a tree with a count', () => {
    expect(texts('tree moves')).toEqual([
      'moves',
      '├── rides',
      '│   └── srisailam.md',
      '└── strava.txt',
      '',
      '1 directory, 2 files',
    ]);
  });

  it('defaults to the working directory', () => {
    const lines = texts('tree');
    expect(lines[0]).toBe('.');
    expect(lines.at(-1)).toBe('4 directories, 12 files');
  });

  it('errors for a missing path or a file', () => {
    expect(texts('tree nope')).toEqual(['nope [error opening dir]']);
    expect(texts('tree about.md')).toEqual(['about.md [error opening dir]']);
    expect(texts('tree -L 2')).toEqual(["tree: invalid option -- 'L'"]);
  });
});

describe('run: echo, whoami, date, uname, history', () => {
  it('echoes words and expands a few variables', () => {
    expect(texts('echo hello   world')).toEqual(['hello world']);
    expect(texts('echo "hello   world"')).toEqual(['hello   world']);
    expect(texts('echo $USER at $HOSTNAME in $PWD', { state: at('music') })).toEqual([
      'guest at room in /home/guest/music',
    ]);
    expect(texts('echo ~ ${HOME} $NOPE.')).toEqual(['/home/guest /home/guest .']);
    expect(texts('echo')).toEqual(['']);
  });

  it('whoami is the guest', () => {
    expect(texts('whoami')).toEqual(['guest']);
  });

  it('date is Hyderabad time', () => {
    expect(texts('date', { now: new Date('2026-12-08T13:12:10Z') })).toEqual([
      'Tue Dec  8 18:42:10 IST 2026',
    ]);
  });

  it('uname and uname -a', () => {
    expect(texts('uname')).toEqual(['Linux']);
    expect(texts('uname -a')).toEqual(['Linux room 6.8 aarch64 GNU/Linux']);
    expect(texts('uname -x')).toEqual(["uname: invalid option -- 'x'"]);
  });

  it('history numbers past commands', () => {
    expect(texts('history', { history: ['ls', 'cd moves', 'history'] })).toEqual([
      '    1  ls',
      '    2  cd moves',
      '    3  history',
    ]);
    expect(texts('history')).toEqual([]);
  });
});

describe('run: help and man', () => {
  it('help lists the commands, aligned, with no hints', () => {
    expect(texts('help')).toEqual([
      'ls [-la] [path...]  list directory contents',
      'cd [dir]            change directory',
      'help                list commands',
    ]);
  });

  it('man prints one command', () => {
    expect(texts('man ls')).toEqual(['ls - list directory contents', 'usage: ls [-la] [path...]']);
    expect(texts('help cd')).toEqual(texts('man cd'));
    expect(texts('man LS')).toEqual(texts('man ls'));
  });

  it('man errors like man', () => {
    expect(texts('man')).toEqual(['What manual page do you want?']);
    expect(texts('man nope')).toEqual(['No manual entry for nope']);
  });
});

describe('run: git log and play', () => {
  const commits: TerminalCommit[] = Array.from({ length: 7 }, (_, i) => ({
    sha: `abc000${i}`,
    repo: i % 2 ? 'ada/engine' : 'ada/notes',
    message: `commit ${i}`,
    timeAgo: `${i + 1}h ago`,
    url: `https://github.com/ada/engine/commit/abc000${i}`,
  }));

  it('prints the fallback without commits', () => {
    expect(sh('git log').lines).toEqual([{ text: 'commits soon', tone: 'muted' }]);
  });

  it('prints the newest commits as links', () => {
    const lines = sh('git log', {}, terminalFixture({ gitLog: commits })).lines;
    expect(lines).toHaveLength(GIT_LOG_COUNT);
    expect(lines[0]).toEqual({
      text: 'abc0000  ada/notes  commit 0  (1h ago)',
      href: 'https://github.com/ada/engine/commit/abc0000',
    });
  });

  it('prints a commit without a hash or URL', () => {
    const d = terminalFixture({ gitLog: [{ repo: 'ada/x', message: 'm', timeAgo: 'now' }] });
    expect(sh('git log', {}, d).lines).toEqual([{ text: 'ada/x  m  (now)' }]);
  });

  it('answers other git commands', () => {
    expect(texts('git')).toEqual(['usage: git log']);
    expect(texts('git status')).toEqual(["git: 'status' is not a git command"]);
    expect(texts('GIT LOG')).toEqual(['commits soon']);
  });

  it('play prints the track, as a link when it has one, or the fallback', () => {
    expect(texts('play')).toEqual(['playing: Album 1 by Artist']);
    const linked = terminalFixture({ play: { title: 'S', artist: 'B', href: 'https://x.test' } });
    expect(sh('play', {}, linked).lines).toEqual([
      { text: 'playing: S by B', href: 'https://x.test' },
    ]);
    expect(sh('play', {}, terminalFixture({ play: null })).lines).toEqual([
      { text: 'nothing playing', tone: 'muted' },
    ]);
  });
});

describe('run: clear and exit', () => {
  it('clear and exit are effects', () => {
    expect(sh('clear')).toEqual({ lines: [], effect: { type: 'clear' }, state: home });
    expect(sh('exit').effect).toEqual({ type: 'close' });
    expect(sh('logout').effect).toEqual({ type: 'close' });
  });
});

describe('run: easter eggs', () => {
  it('sudo, ssh and editors answer politely and do nothing', () => {
    expect(sh('sudo rm -rf /')).toEqual({
      lines: [{ text: 'guest is not in the sudoers file.', tone: 'muted' }],
      effect: null,
      state: home,
    });
    expect(texts('ssh room')).toEqual(['ssh: already here']);
    expect(texts('vim about.md')).toEqual(['vim: read-only']);
    expect(texts('nano')).toEqual(['nano: read-only']);
  });

  it('rm -rf / is refused; other writes are read-only', () => {
    expect(texts('rm -rf /')).toEqual(['nothing was removed']);
    expect(texts('rm -fr ~')).toEqual(['nothing was removed']);
    expect(texts('rm about.md')).toEqual(["rm: cannot remove 'about.md': Read-only file system"]);
    expect(texts('touch x')).toEqual(['touch: Read-only file system']);
    expect(texts('mkdir x')).toEqual(['mkdir: Read-only file system']);
  });
});

describe('run: chaining, pipes and redirects', () => {
  it('runs ; and && in order, keeping the folder', () => {
    const result = sh('cd projects && ls');
    expect(result.lines.map((l) => l.text)).toEqual(['calorease.md  mockr.md']);
    expect(result.state.cwd).toEqual([...HOME, 'projects']);
    expect(texts('cd moves; pwd')).toEqual(['/home/guest/moves']);
  });

  it('&& stops after a failure; || runs only after one', () => {
    expect(texts('cd nope && pwd')).toEqual(['cd: no such file or directory: nope']);
    expect(texts('cd nope || pwd')).toEqual(['cd: no such file or directory: nope', '/home/guest']);
    expect(texts('pwd || whoami')).toEqual(['/home/guest']);
  });

  it('clear in a chain keeps only what came after it', () => {
    expect(sh('ls; clear; whoami')).toMatchObject({
      lines: [{ text: 'guest' }],
      effect: { type: 'clear' },
    });
  });

  it('stops at an effect that leaves the terminal', () => {
    const result = sh('open projects; whoami');
    expect(result.effect).toEqual({ type: 'open', id: 'desk' });
    expect(result.lines.map((l) => l.text)).toEqual(['opening projects…']);
  });

  it('pipes and redirects are not available', () => {
    expect(texts('cat about.md | grep x')).toEqual(['pipes are not supported here']);
    expect(texts('echo hi > notes.txt')).toEqual(['read-only file system: notes.txt']);
    expect(texts('echo "a > b"')).toEqual(['a > b']);
  });
});
