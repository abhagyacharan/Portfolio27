import { describe, expect, it } from 'vitest';
import { firstLine, formatDistance, formatDuration, formatPace, timeAgo, truncate } from './format';

const NOW = new Date('2026-12-07T12:00:00Z');
const ago = (ms: number) => new Date(NOW.getTime() - ms);
const MIN = 60_000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;

describe('timeAgo', () => {
  it('says "just now" under a minute and for future times', () => {
    expect(timeAgo(ago(30_000), NOW)).toBe('just now');
    expect(timeAgo(ago(-HOUR), NOW)).toBe('just now');
  });

  it('counts minutes and hours', () => {
    expect(timeAgo(ago(5 * MIN), NOW)).toBe('5m ago');
    expect(timeAgo(ago(59 * MIN), NOW)).toBe('59m ago');
    expect(timeAgo(ago(2 * HOUR + 10 * MIN), NOW)).toBe('2h ago');
    expect(timeAgo(ago(23 * HOUR), NOW)).toBe('23h ago');
  });

  it('says "yesterday" for 24 to 48 hours', () => {
    expect(timeAgo(ago(DAY), NOW)).toBe('yesterday');
    expect(timeAgo(ago(47 * HOUR), NOW)).toBe('yesterday');
  });

  it('counts days, months and years', () => {
    expect(timeAgo(ago(3 * DAY), NOW)).toBe('3d ago');
    expect(timeAgo(ago(29 * DAY), NOW)).toBe('29d ago');
    expect(timeAgo(ago(65 * DAY), NOW)).toBe('2mo ago');
    expect(timeAgo(ago(800 * DAY), NOW)).toBe('2y ago');
  });

  it('accepts ISO strings and numbers', () => {
    expect(timeAgo('2026-12-07T10:00:00Z', NOW.toISOString())).toBe('2h ago');
    expect(timeAgo(ago(3 * DAY).getTime(), NOW.getTime())).toBe('3d ago');
  });

  it('returns "" for an invalid date', () => {
    expect(timeAgo('not a date', NOW)).toBe('');
  });
});

describe('firstLine', () => {
  it('takes the first non-empty line, trimmed', () => {
    expect(firstLine('feat: add room\n\nLonger body')).toBe('feat: add room');
    expect(firstLine('\r\n  fix: windows line\r\nmore')).toBe('fix: windows line');
    expect(firstLine('   \n')).toBe('');
  });
});

describe('truncate', () => {
  it('leaves short text alone', () => {
    expect(truncate('short')).toBe('short');
    expect(truncate('x'.repeat(28))).toBe('x'.repeat(28));
  });

  it('cuts to 28 characters by default, ending with an ellipsis', () => {
    const out = truncate('feat: add the live-data cache, env and helpers');
    expect(Array.from(out)).toHaveLength(28);
    expect(out).toBe('feat: add the live-data cac…');
  });

  it('does not leave a space before the ellipsis', () => {
    expect(truncate('abcd efgh', 6)).toBe('abcd…');
  });

  it('counts emoji as one character', () => {
    expect(truncate('🎉🎉🎉🎉', 3)).toBe('🎉🎉…');
  });
});

describe('formatDistance', () => {
  it('shows km with one decimal', () => {
    expect(formatDistance(5234)).toBe('5.2 km');
    expect(formatDistance(0)).toBe('0.0 km');
    expect(formatDistance(312_400, 0)).toBe('312 km');
  });
});

describe('formatPace', () => {
  it('shows minutes per km', () => {
    expect(formatPace(5000, 1500)).toBe('5:00 /km');
    expect(formatPace(10_000, 3125)).toBe('5:13 /km');
    expect(formatPace(1000, 359.6)).toBe('6:00 /km');
  });

  it('is empty without distance or time', () => {
    expect(formatPace(0, 100)).toBe('');
    expect(formatPace(100, 0)).toBe('');
  });
});

describe('formatDuration', () => {
  it('formats seconds, minutes and hours', () => {
    expect(formatDuration(45)).toBe('45s');
    expect(formatDuration(2520)).toBe('42m');
    expect(formatDuration(3900)).toBe('1h 05m');
    expect(formatDuration(-5)).toBe('0s');
  });
});
