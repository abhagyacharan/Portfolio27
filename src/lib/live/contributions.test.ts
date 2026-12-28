import { describe, expect, it } from 'vitest';
import { busiest, monthsOf, parseContributions, shortDay, weeksOf } from './contributions';

const dateOf = (i: number) => new Date(Date.UTC(2025, 11, 30 + i)).toISOString().slice(0, 10);
/** As GitHub writes it: attributes in any order, the count in a line of its own. */
const cell = (i: number, level: number, line: string) => `
  <td tabindex="0" style="width: 11px" data-date="${dateOf(i)}" id="day-${i}" data-level="${level}" class="ContributionCalendar-day"></td>
  <tool-tip id="tip-${i}" for="day-${i}" class="sr-only">${line} on December 30th.</tool-tip>`;
const page = (count: number, special: Record<number, [number, string]> = {}) =>
  Array.from({ length: count }, (_, i) =>
    cell(i, ...(special[i] ?? ([0, 'No contributions'] as [number, string]))),
  )
    // They come by day of the week, not by date.
    .sort((_, b) => (b.includes('data-level="0"') ? -1 : 1))
    .join('');

describe('parseContributions', () => {
  it('reads every day with its level and count, in order', () => {
    const calendar = parseContributions(
      page(365, { 3: [1, '1 contribution'], 200: [4, '1,204 contributions'] }),
    )!;
    expect(calendar.total).toBe(1205);
    expect(calendar.days).toHaveLength(365);
    expect(calendar.days[0]).toEqual({ date: '2025-12-30', level: 0, count: 0 });
    expect(calendar.days[3]).toEqual({ date: '2026-01-02', level: 1, count: 1 });
    expect(calendar.days[200]).toMatchObject({ level: 4, count: 1204 });
  });
  it('gives nothing for a page that is not a year of days', () => {
    expect(parseContributions('')).toBeNull();
    expect(parseContributions(page(30))).toBeNull();
    expect(parseContributions(page(365, { 5: [7, '1 contribution'] }))).toBeNull();
    expect(parseContributions(page(365, { 5: [1, 'Some things'] }))).toBeNull();
    expect(parseContributions(page(365).replace(dateOf(9), dateOf(8)))).toBeNull();
  });
});

describe('the calendar', () => {
  const { days } = parseContributions(
    page(365, { 9: [2, '6 contributions'], 40: [2, '6 contributions'] }),
  )!;
  it('has a column for each week, Sunday first', () => {
    const weeks = weeksOf(days);
    // 30 December 2025 is a Tuesday.
    expect(weeks[0]!.slice(0, 3)).toEqual([null, null, days[0]]);
    expect(weeks.flat().filter(Boolean)).toEqual(days);
    expect(weeksOf([])).toEqual([]);
  });
  it('names each month at the week it starts in', () => {
    const months = monthsOf(weeksOf(days));
    expect(months.slice(0, 2)).toEqual([
      { week: 0, name: 'Jan' },
      { week: 5, name: 'Feb' },
    ]);
    expect(months).toHaveLength(12);
  });
  it('knows the busiest day, the latest if there are two', () => {
    expect(busiest(days)).toBe(days[40]);
    expect(busiest(days.slice(0, 5))).toBeNull();
    expect(shortDay('2026-12-04')).toBe('4 Dec');
  });
});
