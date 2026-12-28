import type { Contributions, ContributionDay } from './types';

const DAY_MS = 86_400_000;

/** The attribute of a tag, whatever the order they come in. */
const attribute = (tag: string, name: string) =>
  new RegExp(`\\s${name}="([^"]*)"`).exec(tag)?.[1] ?? null;

/**
 * Reads the contribution calendar that GitHub shows on a public profile
 * (github.com/users/<name>/contributions): a cell for each day with its level (0 to 4), and beside it a
 * line with the count ("5 contributions on July 14th."). Null when it does not look like that any more.
 */
export function parseContributions(html: string): Contributions | null {
  const counts = new Map<string, number>();
  for (const [, tag, text] of html.matchAll(/(<tool-tip\s[^>]*>)([^<]*)<\/tool-tip>/g)) {
    const id = attribute(tag!, 'for');
    const found = /^\s*(No|[\d,]+) contributions? on /.exec(text!);
    if (id && found) counts.set(id, found[1] === 'No' ? 0 : Number(found[1]!.replace(/,/g, '')));
  }
  const days: ContributionDay[] = [];
  for (const [tag] of html.matchAll(/<td\s[^>]*data-date="[^>]*>/g)) {
    const date = attribute(tag, 'data-date')!;
    const level = Number(attribute(tag, 'data-level') ?? NaN);
    const count = counts.get(attribute(tag, 'id') ?? '');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date))) return null;
    if (![0, 1, 2, 3, 4].includes(level) || count === undefined) return null;
    days.push({ date, level: level as ContributionDay['level'], count });
  }
  days.sort((a, b) => a.date.localeCompare(b.date));
  // A year of days in a row, or it is something else.
  if (days.length < 350 || days.length > 380) return null;
  const whole = days.every(
    ({ date }, i) => i === 0 || Date.parse(date) - Date.parse(days[i - 1]!.date) === DAY_MS,
  );
  if (!whole) return null;
  return { total: days.reduce((sum, { count }) => sum + count, 0), days };
}

/** The days in columns of a week, Sunday first; the first one may start later in its week. */
export function weeksOf(days: ContributionDay[]): (ContributionDay | null)[][] {
  if (days.length === 0) return [];
  const lead = new Date(`${days[0]!.date}T00:00:00Z`).getUTCDay();
  const cells = [...Array.from({ length: lead }, () => null), ...days];
  return Array.from({ length: Math.ceil(cells.length / 7) }, (_, i) =>
    cells.slice(i * 7, i * 7 + 7),
  );
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** The weeks a month starts in, with its name; not one so close to the end that its name is cut. */
export function monthsOf(weeks: (ContributionDay | null)[][]): { week: number; name: string }[] {
  return weeks.flatMap((week, index) => {
    const first = week.find((day) => day?.date.endsWith('-01'));
    if (!first || index > weeks.length - 2) return [];
    return [{ week: index, name: MONTHS[Number(first.date.slice(5, 7)) - 1]! }];
  });
}

/** "14 Dec". */
export const shortDay = (date: string) =>
  `${Number(date.slice(8, 10))} ${MONTHS[Number(date.slice(5, 7)) - 1]}`;

/** The day with the most, the latest of them if there are more; null when there were none at all. */
export function busiest(days: ContributionDay[]): ContributionDay | null {
  const top = days.reduce<ContributionDay | null>(
    (best, day) => (day.count > 0 && day.count >= (best?.count ?? 0) ? day : best),
    null,
  );
  return top;
}
