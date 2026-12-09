const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** Minutes as "2 h 15 min", "2 h" or "45 min". `hr` and `min` are the unit labels from content. */
export function formatDuration(minutes: number, hr = 'h', min = 'min'): string {
  const total = Math.max(0, Math.round(minutes));
  const h = Math.floor(total / 60);
  const m = total % 60;
  if (h === 0) return `${m} ${min}`;
  return m === 0 ? `${h} ${hr}` : `${h} ${hr} ${m} ${min}`;
}

/** "2026-11-15" → "15 Nov 2026". Returns the input unchanged if it is not an ISO date. */
export function formatRideDate(iso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  const month = match ? MONTHS[Number(match[2]) - 1] : undefined;
  if (!match || !month) return iso;
  return `${Number(match[3])} ${month} ${match[1]}`;
}

/** Distance with one decimal only when needed: 232 → "232", 112.4 → "112.4". */
export function formatDistance(km: number): string {
  return String(Math.round(km * 10) / 10);
}

/**
 * A trip's dates: "15 Nov 2026" for one day, "12–15 Jan 2027" within a month, "30 Jan – 2 Feb
 * 2027" across months and "30 Dec 2026 – 2 Jan 2027" across years. Non-ISO input comes back as is.
 */
export function formatDateRange(start: string, end?: string): string {
  if (!end || end === start) return formatRideDate(start);
  const a = /^(\d{4})-(\d{2})-(\d{2})/.exec(start);
  const b = /^(\d{4})-(\d{2})-(\d{2})/.exec(end);
  if (!a || !b) return `${formatRideDate(start)} – ${formatRideDate(end)}`;
  const monthA = MONTHS[Number(a[2]) - 1];
  if (a[1] !== b[1]) return `${formatRideDate(start)} – ${formatRideDate(end)}`;
  if (a[2] !== b[2]) return `${Number(a[3])} ${monthA} – ${formatRideDate(end)}`;
  return `${Number(a[3])}–${formatRideDate(end)}`;
}

/** Days from `start` to `end`, both counted: one day when there is no end (or it is earlier). */
export function countDays(start: string, end?: string): number {
  if (!end) return 1;
  const days = Math.round((Date.parse(end) - Date.parse(start)) / 86_400_000) + 1;
  return Number.isFinite(days) && days > 0 ? days : 1;
}
