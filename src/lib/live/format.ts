const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

type DateInput = Date | string | number;

function toMs(value: DateInput): number {
  return value instanceof Date ? value.getTime() : new Date(value).getTime();
}

/**
 * A short relative time: "just now", "5m ago", "2h ago", "yesterday", "3d ago", "4mo ago",
 * "2y ago". Future times read "just now"; an invalid date gives "".
 */
export function timeAgo(date: DateInput, now: DateInput = Date.now()): string {
  const then = toMs(date);
  const at = toMs(now);
  if (Number.isNaN(then) || Number.isNaN(at)) return '';
  const diff = at - then;
  if (diff < MINUTE) return 'just now';
  if (diff < HOUR) return `${Math.floor(diff / MINUTE)}m ago`;
  if (diff < DAY) return `${Math.floor(diff / HOUR)}h ago`;
  if (diff < 2 * DAY) return 'yesterday';
  if (diff < 30 * DAY) return `${Math.floor(diff / DAY)}d ago`;
  if (diff < 365 * DAY) return `${Math.floor(diff / (30 * DAY))}mo ago`;
  return `${Math.floor(diff / (365 * DAY))}y ago`;
}

/** The first non-empty line of a (commit) message, trimmed. */
export function firstLine(message: string): string {
  for (const line of message.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (trimmed) return trimmed;
  }
  return '';
}

/** Cuts text to at most `max` characters (by code point), ending with "…" when cut. */
export function truncate(text: string, max = 28): string {
  const chars = Array.from(text);
  if (chars.length <= max) return text;
  if (max <= 1) return '…'.slice(0, max);
  return `${chars
    .slice(0, max - 1)
    .join('')
    .trimEnd()}…`;
}

/** Metres as kilometres: 5234 → "5.2 km". */
export function formatDistance(metres: number, decimals = 1): string {
  const km = Math.max(0, metres) / 1000;
  return `${km.toFixed(decimals)} km`;
}

/** Pace in minutes per km: 5000 m in 1500 s → "5:00 /km". Empty when there is no distance. */
export function formatPace(distanceM: number, movingS: number): string {
  if (!(distanceM > 0) || !(movingS > 0)) return '';
  const secondsPerKm = Math.round(movingS / (distanceM / 1000));
  const minutes = Math.floor(secondsPerKm / 60);
  const seconds = secondsPerKm % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')} /km`;
}

/** Moving time: 45 → "45s", 2520 → "42m", 3900 → "1h 05m". */
export function formatDuration(seconds: number): string {
  const total = Math.max(0, Math.round(seconds));
  if (total < 60) return `${total}s`;
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  if (hours === 0) return `${minutes}m`;
  return `${hours}h ${String(minutes).padStart(2, '0')}m`;
}
