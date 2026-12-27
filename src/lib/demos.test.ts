import { describe, expect, it } from 'vitest';
import { formatRupees, isRecord, oneRepMax, readTask, recordDays } from './demos';

describe('oneRepMax', () => {
  it('matches the numbers in Trackr', () => {
    expect(oneRepMax({ weight: 62.5, reps: 5 })).toBeCloseTo(72.9, 1);
    expect(oneRepMax({ weight: 20, reps: 6 })).toBeCloseTo(24, 5);
    expect(oneRepMax({ weight: 70, reps: 1 })).toBe(70);
  });
});

describe('isRecord', () => {
  const before = [
    { weight: 15, reps: 10 },
    { weight: 17.5, reps: 8 },
  ];
  it('flags a better estimate', () => {
    expect(isRecord({ weight: 20, reps: 6 }, before)).toBe(true);
  });
  it('flags more weight at the same reps', () => {
    expect(isRecord({ weight: 16, reps: 10 }, before)).toBe(true);
  });
  it('does not flag repeating a set or doing less', () => {
    expect(isRecord({ weight: 17.5, reps: 8 }, before)).toBe(false);
    expect(isRecord({ weight: 10, reps: 5 }, before)).toBe(false);
  });
});

describe('formatRupees', () => {
  it('groups the Indian way and drops paise', () => {
    expect(formatRupees(113000)).toBe('₹1,13,000');
    expect(formatRupees(750.3)).toBe('₹750');
  });
});

describe('recordDays', () => {
  it('marks the days that beat every day before', () => {
    expect(recordDays([60, 62, 62, 61, 65])).toEqual([false, true, false, false, true]);
  });
});

describe('readTask', () => {
  it('takes the day, the time and the list out of what was typed', () => {
    expect(readTask('pay rent tomorrow 5pm #home')).toEqual({
      title: 'Pay rent',
      when: 'Tomorrow, 5:00 pm',
      list: 'Home',
    });
    expect(readTask('Dentist on friday at 11:30 AM')).toEqual({
      title: 'Dentist',
      when: 'Friday, 11:30 am',
    });
  });
  it('leaves the rest alone', () => {
    expect(readTask('Read 20 pages')).toEqual({ title: 'Read 20 pages' });
    expect(readTask('fix issue 5')).toEqual({ title: 'Fix issue 5' });
    expect(readTask('tomorrow')).toEqual({ title: 'Tomorrow', when: 'Tomorrow' });
  });
});
