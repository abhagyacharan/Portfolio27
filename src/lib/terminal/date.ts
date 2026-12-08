import { fillTemplate } from '@/lib/room/template';

let formatter: Intl.DateTimeFormat | undefined;

/**
 * `date` output in Hyderabad time, whatever the visitor's time zone: `template` gets `{weekday}`,
 * `{month}`, `{day}` (space-padded to two), `{time}` (24-hour, with seconds) and `{year}`, so
 * "{weekday} {month} {day} {time} IST {year}" prints "Tue Dec  8 18:42:10 IST 2026".
 */
export function shellDate(date: Date, template: string): string {
  formatter ??= new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Kolkata',
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  });
  const parts: Record<string, string> = {};
  for (const part of formatter.formatToParts(date)) parts[part.type] = part.value;
  const hour = String(Number(parts.hour) % 24).padStart(2, '0');
  return fillTemplate(template, {
    weekday: parts.weekday ?? '',
    month: parts.month ?? '',
    day: (parts.day ?? '').padStart(2, ' '),
    time: `${hour}:${parts.minute}:${parts.second}`,
    year: parts.year ?? '',
  });
}
