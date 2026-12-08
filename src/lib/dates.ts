const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

type YearMonth = { year: string; month?: string };

function parse(value: string): YearMonth {
  const match = /^(\d{4})(?:-(\d{2}))?/.exec(value.trim());
  if (!match) return { year: value.trim() };
  const index = match[2] ? Number(match[2]) - 1 : -1;
  return { year: match[1]!, month: MONTHS[index] };
}

/**
 * A short date range for work and education rows.
 * "2025-02" + "2025-06" → "Feb – Jun 2025"; "2021" + "2025" → "2021 – 2025";
 * no end → "Feb 2025 – now" (`openEnd` replaces "now").
 */
export function formatRange(start: string, end?: string, openEnd = 'now'): string {
  const from = parse(start);
  const fromText = from.month ? `${from.month} ${from.year}` : from.year;
  if (!end) return `${fromText} – ${openEnd}`;
  const to = parse(end);
  const toText = to.month ? `${to.month} ${to.year}` : to.year;
  if (from.month && to.month && from.year === to.year) {
    return from.month === to.month ? toText : `${from.month} – ${toText}`;
  }
  if (!from.month && !to.month && from.year === to.year) return to.year;
  return `${fromText} – ${toText}`;
}

/** "2026-12-07" → "Dec 2026". Returns the input unchanged if it is not an ISO date. */
export function formatMonthYear(isoDate: string): string {
  const { year, month } = parse(isoDate);
  return month ? `${month} ${year}` : isoDate;
}
