import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

import { Strava } from '@/components/life/Strava';
import { Turntable } from '@/components/life/Turntable';
import { getPages, type MusicEntry } from '@/content';
import type { MovesSummary, Track } from '@/lib/live/types';

// Spec §5: with data, each source shows it on the page. These render the
// server components to HTML with fixture data (the e2e suite runs without credentials).

const pages = getPages();
const hoursAgo = (h: number) => new Date(Date.now() - h * 3600_000).toISOString();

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

const turntable = (initial: Track | null, albums: MusicEntry[]) =>
  html(
    createElement(Turntable, {
      initial,
      albums,
      labels: pages.live.music,
      copy: pages.music,
    }),
  );
const html = (node: Parameters<typeof renderToStaticMarkup>[0]) => renderToStaticMarkup(node);

describe('live components with data', () => {
  it('the turntable shows "last played" with a time element and the listen link', () => {
    const out = turntable(track, []);
    expect(out).toContain('Song');
    expect(out).toContain('Band');
    expect(out).toContain(`<time dateTime="${track.playedAt}"`);
    expect(out).toContain('Last played');
    expect(out).toContain(pages.live.music.listen);
    expect(out).toContain(pages.music.start);
  });

  it('the turntable turns by itself only while something is playing', () => {
    const out = turntable({ ...track, nowPlaying: true }, []);
    expect(out).toContain(pages.live.music.nowPlaying);
    expect(out).toContain(pages.music.stop);
  });

  it('the turntable puts an album on when there is no track', () => {
    const out = turntable(null, [{ title: 'Record', artist: 'Band', kind: 'album' }]);
    expect(out).toContain(pages.music.picked);
    expect(out).toContain('aria-label="Record, Band"');
  });

  it('Strava shows the totals, the latest outing, recent outings and the credit', () => {
    const out = html(
      createElement(Strava, {
        summary: moves,
        copy: pages.moves.empty,
        labels: pages.live.strava,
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

  it('Strava waits with a note until the sync is on', () => {
    const out = html(
      createElement(Strava, {
        summary: null,
        copy: pages.moves.empty,
        labels: pages.live.strava,
      }),
    );
    expect(out).toContain(pages.moves.empty.heading);
    expect(out).not.toContain(pages.live.strava.credit);
  });

  it('the turntable is not there without any music', () => {
    expect(turntable(null, [])).toBe('');
  });
});
