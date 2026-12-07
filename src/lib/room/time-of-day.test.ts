import { describe, expect, it } from 'vitest';
import {
  COLOR_KEYS,
  LOOKS,
  NUMBER_KEYS,
  PRESETS,
  clockDateTime,
  clockLabel,
  copyLook,
  hyderabadClock,
  lookAt,
  lookFor,
  mixHex,
  mixLook,
  nextLookOverride,
  resolveLook,
} from './time-of-day';

const at = (h: number, m: number) => h * 60 + m;

describe('hyderabadClock', () => {
  it('reads the time in Asia/Kolkata (UTC+5:30) from a UTC instant', () => {
    const clock = hyderabadClock(new Date('2026-12-07T13:12:00Z'));
    expect(clock).toEqual({ hours: 18, minutes: 42, minutesOfDay: at(18, 42), label: '6:42 pm' });
  });

  it('ignores the offset the date was written in', () => {
    // 09:00 in New York (UTC-5) is 19:30 in Hyderabad.
    const newYork = hyderabadClock(new Date('2026-12-07T09:00:00-05:00'));
    expect(newYork.label).toBe('7:30 pm');
    // 23:50 in Los Angeles (UTC-8) is 13:20 the next day in Hyderabad.
    const la = hyderabadClock(new Date('2026-12-07T23:50:00-08:00'));
    expect(la).toMatchObject({ hours: 13, minutes: 20, label: '1:20 pm' });
  });

  it('crosses midnight in Hyderabad, not in UTC', () => {
    // 18:30 UTC is exactly midnight in Hyderabad.
    expect(hyderabadClock(new Date('2026-12-07T18:30:00Z'))).toMatchObject({
      hours: 0,
      minutes: 0,
      minutesOfDay: 0,
      label: '12:00 am',
    });
    expect(hyderabadClock(new Date('2026-12-07T18:29:00Z')).label).toBe('11:59 pm');
  });
});

describe('clockLabel and clockDateTime', () => {
  it('formats twelve-hour labels', () => {
    expect(clockLabel(0)).toBe('12:00 am');
    expect(clockLabel(at(6, 5))).toBe('6:05 am');
    expect(clockLabel(at(12, 0))).toBe('12:00 pm');
    expect(clockLabel(at(23, 59))).toBe('11:59 pm');
  });

  it('formats a 24-hour time for <time dateTime>', () => {
    expect(clockDateTime(at(6, 5))).toBe('06:05');
    expect(clockDateTime(at(18, 42))).toBe('18:42');
  });
});

describe('lookFor', () => {
  it('follows the boundary table', () => {
    expect(lookFor(at(5, 59))).toBe('night');
    expect(lookFor(at(6, 0))).toBe('morning');
    expect(lookFor(at(9, 59))).toBe('morning');
    expect(lookFor(at(10, 0))).toBe('day');
    expect(lookFor(at(16, 29))).toBe('day');
    expect(lookFor(at(16, 30))).toBe('evening');
    expect(lookFor(at(18, 59))).toBe('evening');
    expect(lookFor(at(19, 0))).toBe('night');
    expect(lookFor(at(0, 0))).toBe('night');
  });
});

describe('lookAt', () => {
  it('is a pure look away from the boundaries', () => {
    expect(lookAt(at(13, 0))).toEqual({ current: 'day', next: 'evening', blend: 0 });
    expect(lookAt(at(2, 0))).toEqual({ current: 'night', next: 'morning', blend: 0 });
  });

  it('starts blending 20 minutes before a boundary: 16:10 is pure day', () => {
    expect(lookAt(at(16, 10))).toEqual({ current: 'day', next: 'evening', blend: 0 });
    expect(lookAt(at(16, 9)).blend).toBe(0);
  });

  it('is half way at the boundary: 16:30 is half day, half evening', () => {
    expect(lookAt(at(16, 30))).toEqual({ current: 'day', next: 'evening', blend: 0.5 });
    expect(lookAt(at(6, 0))).toEqual({ current: 'night', next: 'morning', blend: 0.5 });
    expect(lookAt(at(19, 0))).toEqual({ current: 'evening', next: 'night', blend: 0.5 });
  });

  it('eases (slow at the ends, fast in the middle) and rises steadily', () => {
    const early = lookAt(at(16, 15)).blend;
    const late = lookAt(at(16, 45)).blend;
    expect(early).toBeGreaterThan(0);
    expect(early).toBeLessThan(0.125); // linear would be 0.125
    expect(late).toBeGreaterThan(0.875);
    expect(late).toBeLessThan(1);
    expect(early + late).toBeCloseTo(1, 10); // symmetric
    let previous = -1;
    for (let m = at(16, 10); m < at(16, 50); m++) {
      const { blend } = lookAt(m);
      expect(blend).toBeGreaterThan(previous);
      previous = blend;
    }
  });

  it('hands over to the next look without a jump when the window ends', () => {
    expect(lookAt(at(16, 50))).toEqual({ current: 'evening', next: 'night', blend: 0 });
    const last = lookAt(at(16, 49.999));
    expect(last.current).toBe('day');
    expect(last.blend).toBeCloseTo(1, 4);
  });

  it('wraps around midnight and accepts minutes outside one day', () => {
    expect(lookAt(at(24, 0) + at(16, 30))).toEqual(lookAt(at(16, 30)));
    expect(lookAt(-60)).toEqual(lookAt(at(23, 0)));
  });
});

describe('nextLookOverride', () => {
  it('cycles auto → morning → day → evening → night → auto', () => {
    const seen: (string | null)[] = [];
    let look = nextLookOverride(null);
    while (look !== null) {
      seen.push(look);
      look = nextLookOverride(look);
    }
    expect(seen).toEqual(['morning', 'day', 'evening', 'night']);
  });
});

describe('presets', () => {
  it('lists every field in exactly one of the colour and number key lists', () => {
    for (const look of LOOKS) {
      const keys = Object.keys(PRESETS[look]).sort();
      expect([...COLOR_KEYS, ...NUMBER_KEYS].sort()).toEqual(keys);
    }
  });

  it('keeps the night equal to the prototype lighting', () => {
    expect(PRESETS.night).toMatchObject({
      hemiSky: 0xa9c4ff,
      hemiGround: 0x141a26,
      hemiIntensity: 1.5,
      windowColor: 0x86ecff,
      windowIntensity: 3.2,
      windowX: -9,
      windowY: 7.5,
      windowZ: -1.2,
      fillColor: 0x5a74ff,
      fillIntensity: 0.7,
      lamp: 9,
      monitor: 5,
      neon: 3,
      skyTop: 0x2ef0c4,
      skyMid: 0x0f7fae,
      skyHorizon: 0x0a1a44,
      skyline: 0x071230,
      stars: 1,
      moon: 1,
      sun: 0,
    });
  });

  it('turns the lamp off in the day and on in the evening, with a lower sun in the evening', () => {
    expect(PRESETS.day.lamp).toBe(0);
    expect(PRESETS.evening.lamp).toBeGreaterThan(0);
    expect(PRESETS.evening.windowY).toBeLessThan(PRESETS.day.windowY);
    expect(PRESETS.day.windowIntensity).toBe(
      Math.max(...LOOKS.map((look) => PRESETS[look].windowIntensity)),
    );
    expect(PRESETS.day.stars).toBe(0);
  });
});

describe('mixHex', () => {
  it('mixes per channel', () => {
    expect(mixHex(0x000000, 0xffffff, 0.5)).toBe(0x808080);
    expect(mixHex(0xff0000, 0x0000ff, 0)).toBe(0xff0000);
    expect(mixHex(0xff0000, 0x0000ff, 1)).toBe(0x0000ff);
    expect(mixHex(0x102030, 0x304050, 0.5)).toBe(0x203040);
  });
});

describe('mixLook', () => {
  it('returns the ends at 0 and 1 and the middle at 0.5', () => {
    const out = copyLook(PRESETS.night);
    expect(mixLook(PRESETS.day, PRESETS.evening, 0, out)).toEqual(PRESETS.day);
    expect(mixLook(PRESETS.day, PRESETS.evening, 1, out)).toEqual(PRESETS.evening);
    mixLook(PRESETS.day, PRESETS.evening, 0.5, out);
    expect(out.lamp).toBe((PRESETS.day.lamp + PRESETS.evening.lamp) / 2);
    expect(out.windowY).toBe((PRESETS.day.windowY + PRESETS.evening.windowY) / 2);
    expect(out.hemiSky).toBe(mixHex(PRESETS.day.hemiSky, PRESETS.evening.hemiSky, 0.5));
  });

  it('writes into the given object and leaves the presets alone', () => {
    const before = copyLook(PRESETS.day);
    const out = copyLook(PRESETS.night);
    const result = mixLook(PRESETS.day, PRESETS.evening, 0.3, out);
    expect(result).toBe(out);
    expect(PRESETS.day).toEqual(before);
  });

  it('can mix in place', () => {
    const value = copyLook(PRESETS.day);
    mixLook(value, PRESETS.night, 1, value);
    expect(value).toEqual(PRESETS.night);
  });

  it('clamps t', () => {
    const out = copyLook(PRESETS.night);
    expect(mixLook(PRESETS.day, PRESETS.evening, 2, out)).toEqual(PRESETS.evening);
    expect(mixLook(PRESETS.day, PRESETS.evening, -1, out)).toEqual(PRESETS.day);
  });
});

describe('resolveLook', () => {
  it('uses the override when there is one', () => {
    const out = copyLook(PRESETS.day);
    expect(resolveLook('night', at(12, 0), out)).toEqual(PRESETS.night);
  });

  it('follows the clock otherwise, blending at the boundaries', () => {
    const out = copyLook(PRESETS.night);
    expect(resolveLook(null, at(12, 0), out)).toEqual(PRESETS.day);
    expect(resolveLook(null, at(16, 10), out)).toEqual(PRESETS.day);
    resolveLook(null, at(16, 30), out);
    expect(out.lamp).toBe((PRESETS.day.lamp + PRESETS.evening.lamp) / 2);
    expect(resolveLook(null, at(3, 0), out)).toEqual(PRESETS.night);
  });
});
