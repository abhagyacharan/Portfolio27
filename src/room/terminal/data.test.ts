import { describe, expect, it, vi } from 'vitest';

// `server-only` throws outside React Server Components; stub it for unit tests.
vi.mock('server-only', () => ({}));

import { getMusic, getProjects, getRides, getSite, getTerminalCopy } from '@/content';
import { stripMarks } from '@/lib/marks';
import { COMMANDS } from '@/lib/terminal/commands';
import { HOME, lookup } from '@/lib/terminal/path';
import { run } from '@/lib/terminal/run';
import type { FsDir, FsFile, FsNode, TerminalData } from '@/lib/terminal/types';
import type { LiveData } from '@/server/live';
import { terminalData } from './data';

function node(data: TerminalData, path: string): FsNode | null {
  const found = lookup(data.fs, [...HOME, ...path.split('/').filter(Boolean)]);
  return found.ok ? found.node : null;
}
const names = (dir: FsNode | null) => (dir as FsDir).children.map((child) => child.name);
const texts = (file: FsNode | null) => (file as FsFile).lines.map((line) => line.text);

const LIVE: LiveData = {
  commits: [
    {
      repo: 'someone/portfolio27',
      message: 'feat: add the terminal',
      url: 'https://github.com/someone/portfolio27/commit/abc1234def',
      at: new Date(Date.now() - 2 * 3600_000).toISOString(),
    },
  ],
  liveTrack: { title: 'Song', artist: 'Band', url: 'https://example.com/song', nowPlaying: true },
  track: { title: 'Song', artist: 'Band', url: 'https://example.com/song', nowPlaying: true },
  moves: {
    thisYear: {
      run: { count: 3, distanceM: 15_200, movingS: 5400 },
      ride: { count: 0, distanceM: 0, movingS: 0 },
      walk: { count: 0, distanceM: 0, movingS: 0 },
    },
    allTime: {
      run: { count: 9, distanceM: 52_000, movingS: 18_000 },
      ride: { count: 2, distanceM: 61_000, movingS: 9000 },
      walk: { count: 0, distanceM: 0, movingS: 0 },
    },
    recent: [],
  },
  mapPaths: null,
  albums: [],
};

// These read the real files in content/, so they also check terminal.json validates.
describe('terminalData', () => {
  const data = terminalData();

  it('is plain data that survives serialisation', () => {
    expect(JSON.parse(JSON.stringify(data))).toEqual(data);
  });

  it('has help for every command', () => {
    expect(data.commands.map((c) => c.name).sort()).toEqual([...COMMANDS].sort());
  });

  it('writes the home folder from content', () => {
    const home = names(node(data, ''));
    for (const name of ['about.md', 'work.md', 'education.md', 'contact.md', 'now.md']) {
      expect(home).toContain(name);
    }
    for (const name of ['projects', 'moves', 'music']) expect(home).toContain(name);
  });

  it('has one file per real project and per real ride (samples, trips and outings are left out)', () => {
    const real = getProjects().filter((p) => !p.placeholder);
    expect(names(node(data, 'projects')).sort()).toEqual(real.map((p) => `${p.slug}.md`).sort());
    expect(names(node(data, 'moves/rides')).sort()).toEqual(
      getRides()
        .filter((r) => r.kind === 'ride' && !r.placeholder)
        .map((r) => `${r.slug}.md`)
        .sort(),
    );
    const [first] = real;
    expect(texts(node(data, `projects/${first.slug}.md`))[0]).toBe(`# ${first.title}`);
  });

  it('opens folders in their room panels', () => {
    expect(node(data, 'projects')?.open).toEqual({ room: 'desk', href: '/#projects' });
    expect(node(data, 'moves')?.open).toEqual({ room: 'bike', href: '/life#rides' });
    expect(node(data, 'music')?.open).toEqual({ room: 'records', href: '/life#music' });
    expect(node(data, 'now.md')?.open).toEqual({ room: 'corkboard', href: '/#work-currently' });
    expect(node(data, 'about.md')?.open).toEqual({ room: 'shelf', href: '/' });
  });

  it('about.md starts with the owner and has no Markdown left', () => {
    const site = getSite();
    const lines = texts(node(data, 'about.md'));
    expect(lines[0]).toBe(`# ${site.name.accent} ${site.name.rest}`);
    // The pen-underline markers (*word*, _word_) are for the text site, not the terminal.
    expect(lines).toContain(stripMarks(site.about));
    expect(lines.some((line) => line.includes('**'))).toBe(false);
  });

  it('contact.md lists only the live links, and only those links can be opened', () => {
    const site = getSite();
    const live = Object.values(site.links).filter((href) => href !== '#' && href !== '');
    const file = node(data, 'contact.md') as FsFile;
    const linked = file.lines.filter((line) => line.href).map((line) => line.href);
    expect(linked.sort()).toEqual([...live].sort());
    for (const href of live) expect(data.links).toContain(href);
  });

  it('has no live files and prints fallbacks without live data', () => {
    expect(names(node(data, 'moves'))).toEqual(['rides']);
    expect(names(node(data, 'music'))).toEqual(['on-repeat.md']);
    const copy = getTerminalCopy();
    expect(data.gitLog).toEqual([]);
    expect(run('git log', data, { room: true }).lines.map((l) => l.text)).toEqual(
      copy.fallbacks.gitLog,
    );
  });

  it('plays the first curated entry without live data', () => {
    const first = getMusic()[0];
    expect(data.play).toMatchObject({ title: first?.title, artist: first?.artist });
  });

  it('adds the live files, commits and track with live data', () => {
    const withLive = terminalData(LIVE);
    expect(names(node(withLive, 'moves'))).toEqual(['rides', 'strava.txt']);
    // One line per type with any activity; walks never happened, so no walk line.
    expect(texts(node(withLive, 'moves/strava.txt'))).toEqual([
      'run  15.2 km this year · 52.0 km all time',
      'ride  0.0 km this year · 61.0 km all time',
      'Powered by Strava',
    ]);
    expect(texts(node(withLive, 'music/now-playing.txt'))).toEqual(['now playing: Song by Band']);
    expect(withLive.gitLog).toEqual([
      {
        sha: 'abc1234',
        repo: 'someone/portfolio27',
        message: 'feat: add the terminal',
        timeAgo: expect.stringMatching(/2h/),
        url: 'https://github.com/someone/portfolio27/commit/abc1234def',
      },
    ]);
    expect(withLive.play).toEqual({
      title: 'Song',
      artist: 'Band',
      href: 'https://example.com/song',
    });
    expect(JSON.parse(JSON.stringify(withLive))).toEqual(withLive);
  });
});
