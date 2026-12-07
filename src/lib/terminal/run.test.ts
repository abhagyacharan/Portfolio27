import { describe, expect, it } from 'vitest';
import { terminalFixture } from './fixture';
import { GIT_LOG_COUNT, run } from './run';
import type { TerminalCommit } from './types';

const data = terminalFixture();
const room = { room: true };
const page = { room: false };

const texts = (input: string, context = room, d = data) =>
  run(input, d, context).lines.map((line) => line.text);

describe('run: basics', () => {
  it('prints nothing for blank input', () => {
    expect(run('   ', data, room)).toEqual({ lines: [], effect: null });
  });

  it('is case-insensitive and ignores extra spaces', () => {
    expect(texts('  WHOAMI  ')).toEqual(data.whoami);
    expect(texts('Git   Log')).toEqual(data.fallbacks.gitLog);
  });
});

describe('run: help', () => {
  it('prints each command with its line, aligned', () => {
    expect(texts('help')).toEqual([
      'help         list commands',
      'ls           list sections',
      'open <name>  open a section or project',
    ]);
  });
});

describe('run: ls', () => {
  it('lists the sections', () => {
    expect(texts('ls')).toEqual(['projects/  moves/  music/  now/  about/']);
  });

  it('lists project slugs with their one-liners', () => {
    expect(texts('ls projects')).toEqual([
      'mockr      Mock interviews.',
      'calorease  Food photos to nutrition.',
    ]);
    expect(texts('ls Projects/')).toEqual(texts('ls projects'));
  });

  it('says so when there are no projects', () => {
    expect(texts('ls projects', room, terminalFixture({ projects: [] }))).toEqual([
      'no projects yet',
    ]);
  });

  it('points other sections at open', () => {
    expect(texts('ls music')).toEqual(['did you mean open music?']);
  });

  it('reports unknown names with a suggestion', () => {
    const result = run('ls projcts', data, room);
    expect(result.lines).toEqual([
      { text: 'no such section or project: projcts', tone: 'error' },
      { text: 'did you mean ls projects?', tone: 'muted' },
    ]);
    expect(result.effect).toBeNull();
  });
});

describe('run: open', () => {
  it('opens the section’s room panel when the room is on the page', () => {
    expect(run('open projects', data, room)).toEqual({
      lines: [{ text: 'opening projects', tone: 'muted' }],
      effect: { type: 'open', id: 'desk' },
    });
    expect(run('open about', data, room).effect).toEqual({ type: 'open', id: 'shelf' });
    expect(run('open music/', data, room).effect).toEqual({ type: 'open', id: 'records' });
    expect(run('OPEN Moves', data, room).effect).toEqual({ type: 'open', id: 'bike' });
    expect(run('open now', data, room).effect).toEqual({ type: 'open', id: 'corkboard' });
  });

  it('navigates to the section page without the room', () => {
    expect(run('open projects', data, page).effect).toEqual({
      type: 'navigate',
      href: '/projects',
    });
    expect(run('open now', data, page).effect).toEqual({ type: 'navigate', href: '/now' });
  });

  it('navigates for a section with no room object', () => {
    const d = terminalFixture({ sections: [{ name: 'notes', href: '/notes', roomId: null }] });
    expect(run('open notes', d, room).effect).toEqual({ type: 'navigate', href: '/notes' });
  });

  it('navigates to a project page by slug, room or not', () => {
    expect(run('open mockr', data, room)).toEqual({
      lines: [{ text: 'opening mockr', tone: 'muted' }],
      effect: { type: 'navigate', href: '/projects/mockr' },
    });
    expect(run('open calorease', data, page).effect).toEqual({
      type: 'navigate',
      href: '/projects/calorease',
    });
  });

  it('prefers the section when a project shares its name', () => {
    const d = terminalFixture({ projects: [{ slug: 'music', oneLiner: 'x' }] });
    expect(run('open music', d, room).effect).toEqual({ type: 'open', id: 'records' });
  });

  it('prints usage without a name', () => {
    expect(run('open', data, room)).toEqual({
      lines: [{ text: 'usage: open <section or project>', tone: 'muted' }],
      effect: null,
    });
  });

  it('reports unknown names with the closest section or slug', () => {
    expect(texts('open projetcs')).toEqual([
      'no such section or project: projetcs',
      'did you mean open projects?',
    ]);
    expect(texts('open mokr')).toEqual([
      'no such section or project: mokr',
      'did you mean open mockr?',
    ]);
    expect(texts('open photos')).toEqual(['no such section or project: photos']);
    expect(run('open photos', data, room).effect).toBeNull();
  });
});

describe('run: now and cat now', () => {
  it('prints the now lines', () => {
    expect(texts('now')).toEqual(data.now);
    expect(texts('cat now')).toEqual(data.now);
    expect(texts('cat now/')).toEqual(data.now);
  });

  it('prints usage or not-found for other cat targets', () => {
    expect(texts('cat')).toEqual(['usage: cat now']);
    expect(texts('cat nwo')).toEqual(['no such section or project: nwo', 'did you mean cat now?']);
  });
});

describe('run: whoami', () => {
  it('prints the two intro lines', () => {
    expect(texts('whoami')).toEqual(['Ada Lovelace', 'Engineer. Based in London.']);
  });
});

describe('run: git log', () => {
  it('prints the fallback without commits', () => {
    expect(run('git log', data, room)).toEqual({
      lines: [{ text: 'commits soon', tone: 'muted' }],
      effect: null,
    });
  });

  it('prints the newest commits, linked when they have a url', () => {
    const commits: TerminalCommit[] = Array.from({ length: 7 }, (_, i) => ({
      repo: i === 0 ? 'portfolio' : 'mockr',
      message: `commit ${i}`,
      timeAgo: `${i + 1}h ago`,
      ...(i === 1 ? {} : { url: `https://github.com/ada/r/commit/${i}` }),
    }));
    const result = run('git log', terminalFixture({ gitLog: commits }), room);
    expect(result.lines).toHaveLength(GIT_LOG_COUNT);
    expect(result.lines[0]).toEqual({
      text: 'portfolio  commit 0  1h ago',
      href: 'https://github.com/ada/r/commit/0',
    });
    expect(result.lines[1]).toEqual({ text: 'mockr      commit 1  2h ago' });
  });

  it('treats other git commands as unknown and suggests git log', () => {
    expect(texts('git')).toEqual(['command not found: git', 'did you mean git log?']);
    expect(texts('git status')).toEqual(['command not found: git status', 'did you mean git log?']);
  });
});

describe('run: play', () => {
  it('prints the track, linked when it has one', () => {
    expect(run('play', data, room).lines).toEqual([{ text: 'on repeat: Album 1 by Artist' }]);
    const linked = terminalFixture({
      play: { title: 'Song', artist: 'Band', href: 'https://example.com/song' },
    });
    expect(run('play', linked, room).lines).toEqual([
      { text: 'on repeat: Song by Band', href: 'https://example.com/song' },
    ]);
  });

  it('prints the fallback without a track', () => {
    expect(texts('play', room, terminalFixture({ play: null }))).toEqual(['nothing playing']);
  });
});

describe('run: stats', () => {
  it('prints the fallback without data', () => {
    expect(run('stats', data, room).lines).toEqual([{ text: 'stats soon', tone: 'muted' }]);
  });

  it('prints the totals when there are some', () => {
    const d = terminalFixture({ stats: ['run  120 km', 'ride  800 km'] });
    expect(texts('stats', room, d)).toEqual(['run  120 km', 'ride  800 km']);
  });
});

describe('run: contact', () => {
  it('prints each link with its label', () => {
    expect(run('contact', data, room).lines).toEqual([
      { text: 'email   ada@example.com', href: 'mailto:ada@example.com' },
      { text: 'github  github.com/ada', href: 'https://github.com/ada' },
    ]);
  });

  it('prints the fallback without links', () => {
    expect(texts('contact', room, terminalFixture({ contact: [] }))).toEqual(['no links yet']);
  });
});

describe('run: clear and exit', () => {
  it('clears', () => {
    expect(run('clear', data, room)).toEqual({ lines: [], effect: { type: 'clear' } });
  });

  it('closes', () => {
    expect(run('exit', data, room)).toEqual({ lines: [], effect: { type: 'close' } });
    expect(run('EXIT now', data, page)).toEqual({ lines: [], effect: { type: 'close' } });
  });
});

describe('run: unknown commands', () => {
  it('says the command is unknown and suggests the closest', () => {
    expect(run('hlep', data, room)).toEqual({
      lines: [
        { text: 'command not found: hlep', tone: 'error' },
        { text: 'did you mean help?', tone: 'muted' },
      ],
      effect: null,
    });
    expect(texts('sl')).toEqual(['command not found: sl', 'did you mean ls?']);
    expect(texts('whomai')).toEqual(['command not found: whomai', 'did you mean whoami?']);
    expect(texts('gti log')).toEqual(['command not found: gti', 'did you mean git log?']);
  });

  it('keeps the typed case in the message', () => {
    expect(texts('Hlep')[0]).toBe('command not found: Hlep');
  });

  it('suggests nothing when nothing is close', () => {
    expect(texts('rm -rf /')).toEqual(['command not found: rm']);
    expect(texts('photos/')).toEqual(['command not found: photos/']);
  });
});
