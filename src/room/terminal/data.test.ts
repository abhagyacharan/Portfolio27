import { describe, expect, it, vi } from 'vitest';

// `server-only` throws outside React Server Components; stub it for unit tests.
vi.mock('server-only', () => ({}));

import { getMusic, getPages, getProjects, getSite } from '@/content';
import { run } from '@/lib/terminal/run';
import { terminalData } from './data';

// These read the real files in content/, so they also check the terminal block validates.
describe('terminalData', () => {
  const data = terminalData();

  it('is plain data that survives serialisation', () => {
    expect(JSON.parse(JSON.stringify(data))).toEqual(data);
  });

  it('maps every section to its room object', () => {
    expect(data.sections.map((s) => s.name)).toEqual([
      'projects',
      'moves',
      'music',
      'now',
      'about',
    ]);
    expect(data.sections.map((s) => s.roomId)).toEqual([
      'desk',
      'bike',
      'records',
      'corkboard',
      'shelf',
    ]);
  });

  it('lists the real projects only', () => {
    const real = getProjects().filter((p) => !p.placeholder);
    expect(data.projects.map((p) => p.slug)).toEqual(real.map((p) => p.slug));
    expect(data.projects.every((p) => p.oneLiner.length > 0)).toBe(true);
  });

  it('reads the now lines as plain text', () => {
    expect(data.now.length).toBeGreaterThan(0);
    expect(data.now.some((line) => line.includes('**'))).toBe(false);
  });

  it('fills whoami from the site', () => {
    const site = getSite();
    expect(data.whoami).toHaveLength(2);
    expect(data.whoami[0]).toBe(`${site.name.accent} ${site.name.rest}`);
    expect(data.whoami[1]).toContain(site.location);
    expect(data.whoami.join(' ')).not.toMatch(/\{\w+\}/);
  });

  it('only lists contact links that are live', () => {
    const site = getSite();
    const live = Object.values(site.links).filter((href) => href !== '#' && href !== '');
    expect(data.contact).toHaveLength(live.length + (site.email ? 1 : 0));
    expect(data.contact.every((link) => link.href !== '#')).toBe(true);
  });

  it('plays the first curated entry', () => {
    const first = getMusic()[0];
    expect(data.play).toMatchObject({ title: first?.title, artist: first?.artist });
  });

  it('leaves live sources empty without live data so commands print fallbacks', () => {
    const copy = getPages().terminal;
    expect(data.gitLog).toEqual([]);
    expect(data.stats).toEqual([]);
    expect(run('git log', data, { room: true }).lines.map((l) => l.text)).toEqual(
      copy.fallbacks.gitLog,
    );
    expect(run('stats', data, { room: true }).lines.map((l) => l.text)).toEqual(
      copy.fallbacks.stats,
    );
  });

  it('prints live commits and the live track when there are some', () => {
    const live = {
      commits: [
        {
          repo: 'someone/portfolio27',
          message: 'feat: add the terminal',
          url: 'https://github.com/someone/portfolio27/commit/abc1234',
          at: new Date(Date.now() - 2 * 3600_000).toISOString(),
        },
      ],
      liveTrack: null,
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
    };
    const withLive = terminalData(live);
    expect(withLive.gitLog).toEqual([
      {
        repo: 'someone/portfolio27',
        message: 'feat: add the terminal',
        timeAgo: expect.stringMatching(/2h/),
        url: 'https://github.com/someone/portfolio27/commit/abc1234',
      },
    ]);
    expect(withLive.play).toEqual({
      title: 'Song',
      artist: 'Band',
      href: 'https://example.com/song',
    });
    // One line per type with any activity; walks never happened, so no walk line.
    expect(withLive.stats).toEqual([
      'run  15.2 km this year · 52.0 km all time',
      'ride  0.0 km this year · 61.0 km all time',
      'Powered by Strava',
    ]);
    expect(JSON.parse(JSON.stringify(withLive))).toEqual(withLive);
  });
});
