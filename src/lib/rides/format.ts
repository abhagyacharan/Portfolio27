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
