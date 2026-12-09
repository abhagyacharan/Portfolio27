import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

import { MovesLive } from '@/components/site/MovesLive';
import { getPages } from '@/content';
import type { Commit, MovesSummary, Track } from '@/lib/live/types';
import { roomPanels } from '@/room/panels/panels';
import type { LiveData } from '@/server/live';
import { LatestCommit } from './LatestCommit';
import { NowPlaying } from './NowPlaying';

// Spec §5: with data, each source shows it on the pages and in the panels. These render the
// server components to HTML with fixture data (the e2e suite runs without credentials).

const pages = getPages();
const hoursAgo = (h: number) => new Date(Date.now() - h * 3600_000).toISOString();

const commit: Commit = {
  repo: 'someone/portfolio27',
  message: 'feat: show live data',
  url: 'https://github.com/someone/portfolio27/commit/abc1234',
  at: hoursAgo(2),
};
const track: Track = {
  title: 'Song',
  artist: 'Band',
  url: 'https://www.last.fm/music/Band/_/Song',
  nowPlaying: false,
  playedAt: hoursAgo(3),
};
const T = (count: number, km: number) => ({ count, distanceM: km * 1000, movingS: km * 300 });
const moves: MovesSummary = {
  thisYear: { run: T(4, 21.5), ride: T(2, 60), walk: T(0, 0) },
  allTime: { run: T(20, 140), ride: T(9, 410), walk: T(3, 12) },
  recent: [
    { type: 'run', distanceM: 5200, movingS: 1680, startDate: hoursAgo(20), path: 'M8,8L92,92' },
    { type: 'ride', distanceM: 24100, movingS: 3600, startDate: hoursAgo(70) },
  ],
};
const live: LiveData = {
  commits: [commit],
  liveTrack: track,
  track,
  moves,
  mapPaths: null,
  albums: [],
};

const html = (node: Parameters<typeof renderToStaticMarkup>[0]) => renderToStaticMarkup(node);

describe('live components with data', () => {
  it('LatestCommit shows the repo, message, a time element and a named link', () => {
    const out = html(createElement(LatestCommit, { commit, labels: pages.live.github }));
    expect(out).toContain('someone/portfolio27');
    expect(out).toContain('feat: show live data');
    expect(out).toContain(`<time dateTime="${commit.at}"`);
    expect(out).toContain(pages.live.github.view);
    expect(out).toContain(`href="${commit.url}"`);
  });

  it('NowPlaying shows "last played" with a time element and the listen link', () => {
    const out = html(createElement(NowPlaying, { track, labels: pages.live.music }));
    expect(out).toContain('Song');
    expect(out).toContain('Band');
    expect(out).toContain(`<time dateTime="${track.playedAt}"`);
    expect(out).toContain('Last played');
    expect(out).toContain(pages.live.music.listen);
  });

  it('MovesLive shows the totals, the latest outing, recent outings and the credit', () => {
    const out = html(
      createElement(MovesLive, {
        summary: moves,
        copy: pages.moves.empty,
        strava: pages.live.strava,
      }),
    );
    expect(out).toContain(pages.live.strava.latest);
    expect(out).toContain(pages.live.strava.thisYear);
    expect(out).toContain(pages.live.strava.recent);
    expect(out).toContain(pages.live.strava.credit);
    expect(out).toContain('21.5');
    expect(out).toContain('5.2 km run');
    expect(out).toContain(`<time dateTime="${moves.recent[0]!.startDate}"`);
    expect(out).toContain('role="img"');
  });

  it('room panels add the commit (desk), the track (records) and moves (bike)', () => {
    const panels = roomPanels(live);
    expect(html(createElement('div', null, panels.desk))).toContain('feat: show live data');
    expect(html(createElement('div', null, panels.records))).toContain('Last played');
    const bike = html(createElement('div', null, panels.bike));
    expect(bike).toContain('5.2 km run');
    expect(bike).toContain(pages.live.strava.credit);
  });

  it('room panels without live data keep their fallbacks', () => {
    const panels = roomPanels(null);
    const bike = html(createElement('div', null, panels.bike));
    expect(bike).toContain('/moves/');
    expect(bike).not.toContain(pages.live.strava.credit);
    expect(html(createElement('div', null, panels.desk))).not.toContain(pages.live.github.view);
  });
});
