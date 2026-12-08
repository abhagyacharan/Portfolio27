import { describe, expect, it } from 'vitest';
import { shellDate } from './date';

const TEMPLATE = '{weekday} {month} {day} {time} IST {year}';

describe('shellDate', () => {
  it('prints Hyderabad time (UTC+5:30) whatever the visitor’s zone', () => {
    expect(shellDate(new Date('2026-12-08T13:12:10Z'), TEMPLATE)).toBe(
      'Tue Dec  8 18:42:10 IST 2026',
    );
  });

  it('rolls over to the next day in Hyderabad', () => {
    expect(shellDate(new Date('2026-12-31T19:00:05Z'), TEMPLATE)).toBe(
      'Fri Jan  1 00:30:05 IST 2027',
    );
  });

  it('pads one-digit days and keeps two-digit ones', () => {
    expect(shellDate(new Date('2026-10-14T00:00:00Z'), '{day}')).toBe('14');
    expect(shellDate(new Date('2026-10-04T00:00:00Z'), '{day}')).toBe(' 4');
  });
});
