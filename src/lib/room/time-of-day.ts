/**
 * The room's time of day (PRD §5.2): the clock in Hyderabad, the four looks, the blends between
 * them and the light and sky values of each look. Plain numbers only (colours are 0xRRGGBB in
 * sRGB), so it is testable without three.js; the room converts them.
 */

export const LOOKS = ['morning', 'day', 'evening', 'night'] as const;
export type Look = (typeof LOOKS)[number];

/** Where each look starts, in minutes after midnight (IST). Night runs past midnight to 06:00. */
export const LOOK_STARTS: Record<Look, number> = {
  morning: 6 * 60,
  day: 10 * 60,
  evening: 16 * 60 + 30,
  night: 19 * 60,
};

/** Blends run over this many minutes, centred on each boundary (D1). */
export const BLEND_MINUTES = 40;

const DAY_MINUTES = 24 * 60;
const TIME_ZONE = 'Asia/Kolkata';

export type HyderabadClock = {
  /** 0–23. */
  hours: number;
  /** 0–59. */
  minutes: number;
  /** Minutes after midnight, 0–1439. */
  minutesOfDay: number;
  /** "6:42 pm". */
  label: string;
};

let formatter: Intl.DateTimeFormat | undefined;

/** The time in Hyderabad at `date`. The visitor's own time zone never matters. */
export function hyderabadClock(date: Date): HyderabadClock {
  formatter ??= new Intl.DateTimeFormat('en-GB', {
    timeZone: TIME_ZONE,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  });
  let hours = 0;
  let minutes = 0;
  for (const part of formatter.formatToParts(date)) {
    if (part.type === 'hour') hours = Number(part.value) % 24;
    else if (part.type === 'minute') minutes = Number(part.value);
  }
  const minutesOfDay = hours * 60 + minutes;
  return { hours, minutes, minutesOfDay, label: clockLabel(minutesOfDay) };
}

/** "6:42 pm" for minutes after midnight. */
export function clockLabel(minutesOfDay: number): string {
  const m = Math.floor(wrapMinutes(minutesOfDay));
  const hours = Math.floor(m / 60);
  const minutes = m % 60;
  const h12 = hours % 12 === 0 ? 12 : hours % 12;
  return `${h12}:${String(minutes).padStart(2, '0')} ${hours < 12 ? 'am' : 'pm'}`;
}

/** "18:42", for a <time> element's dateTime. */
export function clockDateTime(minutesOfDay: number): string {
  const m = Math.floor(wrapMinutes(minutesOfDay));
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
}

/** Minutes into 0–1440 (fractions kept). */
function wrapMinutes(minutes: number): number {
  return ((minutes % DAY_MINUTES) + DAY_MINUTES) % DAY_MINUTES;
}

/** The look the boundary table says it is (no blending). */
export function lookFor(minutesOfDay: number): Look {
  const m = wrapMinutes(minutesOfDay);
  if (m < LOOK_STARTS.morning || m >= LOOK_STARTS.night) return 'night';
  if (m < LOOK_STARTS.day) return 'morning';
  if (m < LOOK_STARTS.evening) return 'day';
  return 'evening';
}

/** The look after `look` in the day. */
export function followingLook(look: Look): Look {
  return LOOKS[(LOOKS.indexOf(look) + 1) % LOOKS.length] as Look;
}

function previousLook(look: Look): Look {
  return LOOKS[(LOOKS.indexOf(look) + LOOKS.length - 1) % LOOKS.length] as Look;
}

/** Smoothstep: eases in and out, 0.5 at 0.5. */
const ease = (t: number) => t * t * (3 - 2 * t);

export type LookBlend = {
  /** The look being blended from. */
  current: Look;
  /** The look being blended towards. */
  next: Look;
  /** 0 = all `current`, 1 = all `next` (eased). */
  blend: number;
};

/**
 * The look at a time of day: draw `mixLook(PRESETS[current], PRESETS[next], blend)`. Outside the
 * blend windows `blend` is 0 and `current` is the table's look. Inside a window (20 minutes either
 * side of a boundary) `current` is the look before the boundary, so it stays `current` for the
 * 20 minutes after it too, with `blend` above 0.5. 16:10 is pure day, 16:30 half day and half
 * evening, 16:50 all evening.
 */
export function lookAt(minutesOfDay: number): LookBlend {
  const m = wrapMinutes(minutesOfDay);
  const half = BLEND_MINUTES / 2;
  for (const look of LOOKS) {
    const start = LOOK_STARTS[look];
    if (m >= start - half && m < start + half) {
      return {
        current: previousLook(look),
        next: look,
        blend: ease((m - start + half) / BLEND_MINUTES),
      };
    }
  }
  const current = lookFor(m);
  return { current, next: followingLook(current), blend: 0 };
}

/** The look override cycle of the room's toggle: auto (null) → morning → day → evening → night → auto. */
export function nextLookOverride(look: Look | null): Look | null {
  if (look === null) return LOOKS[0];
  return look === LOOKS[LOOKS.length - 1] ? null : followingLook(look);
}

/**
 * Everything one look sets. Colours are 0xRRGGBB (sRGB). Sky positions are fractions of the
 * window's width and height from its top-left corner; the sky's gradient runs from the top-right
 * corner (`skyTop`) to the bottom-left (`skyHorizon`), as in the prototype.
 */
export type LookPreset = {
  /** Sky gradient: top-right corner, the stop at 45 %, bottom-left corner. */
  skyTop: number;
  skyMid: number;
  skyHorizon: number;
  /** The city skyline silhouette. */
  skyline: number;
  /** Star visibility, 0–1. */
  stars: number;
  /** Moon visibility, 0–1 (the moon sits where the prototype drew it). */
  moon: number;
  /** Sun visibility, 0–1, its centre, radius (px on the 256 px wide sky) and colour. */
  sun: number;
  sunX: number;
  sunY: number;
  sunRadius: number;
  sunColor: number;
  /** Hemisphere light. */
  hemiSky: number;
  hemiGround: number;
  hemiIntensity: number;
  /** The light through the window (the only one with a shadow): colour, strength, position. */
  windowColor: number;
  windowIntensity: number;
  windowX: number;
  windowY: number;
  windowZ: number;
  /** The fill light from the front. */
  fillColor: number;
  fillIntensity: number;
  /** Point lights: the desk lamp, the monitors' glow, the neon sign. */
  lamp: number;
  monitor: number;
  neon: number;
};

export const COLOR_KEYS = [
  'skyTop',
  'skyMid',
  'skyHorizon',
  'skyline',
  'sunColor',
  'hemiSky',
  'hemiGround',
  'windowColor',
  'fillColor',
] as const satisfies readonly (keyof LookPreset)[];

export const NUMBER_KEYS = [
  'stars',
  'moon',
  'sun',
  'sunX',
  'sunY',
  'sunRadius',
  'hemiIntensity',
  'windowIntensity',
  'windowX',
  'windowY',
  'windowZ',
  'fillIntensity',
  'lamp',
  'monitor',
  'neon',
] as const satisfies readonly (keyof LookPreset)[];

/** The prototype's night (src/room/Lights.tsx before phase 3), exactly. */
const NIGHT: LookPreset = {
  skyTop: 0x2ef0c4,
  skyMid: 0x0f7fae,
  skyHorizon: 0x0a1a44,
  skyline: 0x071230,
  stars: 1,
  moon: 1,
  sun: 0,
  // Where evening's sun set, so it fades without sliding.
  sunX: 0.66,
  sunY: 0.72,
  sunRadius: 20,
  sunColor: 0xffc27a,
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
};

/** The four looks (PRD §5.2). */
export const PRESETS: Record<Look, LookPreset> = {
  // Pale teal to soft gold; cool daylight from the window, lamp off.
  morning: {
    skyTop: 0x8fe3dc,
    skyMid: 0xc9ecd9,
    skyHorizon: 0xffd391,
    skyline: 0x34485f,
    stars: 0,
    moon: 0,
    sun: 0.9,
    sunX: 0.7,
    sunY: 0.66,
    sunRadius: 16,
    sunColor: 0xfff1cf,
    hemiSky: 0xcfe6ff,
    hemiGround: 0x232a36,
    hemiIntensity: 2.8,
    windowColor: 0xd9f1ff,
    windowIntensity: 3.4,
    windowX: -9,
    windowY: 5.6,
    windowZ: -4.2,
    fillColor: 0xc4d4ff,
    fillIntensity: 1.6,
    lamp: 0,
    monitor: 3.5,
    neon: 1.8,
  },
  // Bright teal to blue; the strongest window light, lamp off.
  day: {
    skyTop: 0x2f9df0,
    skyMid: 0x47c3ee,
    skyHorizon: 0x9eeee6,
    skyline: 0x2c4866,
    stars: 0,
    moon: 0,
    sun: 1,
    sunX: 0.72,
    sunY: 0.2,
    sunRadius: 13,
    sunColor: 0xfffbe8,
    hemiSky: 0xe2efff,
    hemiGround: 0x30363f,
    hemiIntensity: 3.6,
    windowColor: 0xfff6e6,
    windowIntensity: 4.4,
    windowX: -7,
    windowY: 10,
    windowZ: -1.5,
    fillColor: 0xeef3ff,
    fillIntensity: 2.2,
    lamp: 0,
    monitor: 2.5,
    neon: 1.4,
  },
  // Orange to magenta to blue; a warm low sun with long shadows, the lamp turns on.
  evening: {
    skyTop: 0x2c3c9a,
    skyMid: 0xc04a8c,
    skyHorizon: 0xff9a52,
    skyline: 0x2a1736,
    stars: 0.15,
    moon: 0,
    sun: 1,
    sunX: 0.66,
    sunY: 0.72,
    sunRadius: 20,
    sunColor: 0xffc27a,
    hemiSky: 0xffb59c,
    hemiGround: 0x1c1420,
    hemiIntensity: 1.4,
    windowColor: 0xffa25a,
    windowIntensity: 3.8,
    windowX: -9,
    windowY: 3.2,
    windowZ: 2.6,
    fillColor: 0x7b6cff,
    fillIntensity: 0.6,
    lamp: 9,
    monitor: 4.5,
    neon: 2.6,
  },
  night: NIGHT,
};

/** Mixes two 0xRRGGBB colours per channel (sRGB). */
export function mixHex(a: number, b: number, t: number): number {
  if (t <= 0) return a;
  if (t >= 1) return b;
  const r = Math.round(((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t);
  const g = Math.round(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t);
  const bl = Math.round((a & 255) + ((b & 255) - (a & 255)) * t);
  return (r << 16) | (g << 8) | bl;
}

/**
 * Interpolates two looks into `out` and returns it. No allocation, so it can run per frame; `out`
 * may be `a` or `b`.
 */
export function mixLook(a: LookPreset, b: LookPreset, t: number, out: LookPreset): LookPreset {
  const k = Math.min(1, Math.max(0, t));
  for (const key of COLOR_KEYS) out[key] = mixHex(a[key], b[key], k);
  // This form is exact at both ends (k = 0 gives a, k = 1 gives b).
  for (const key of NUMBER_KEYS) out[key] = a[key] * (1 - k) + b[key] * k;
  return out;
}

/** A fresh, independent copy of a look (to use as a reusable `out`). */
export function copyLook(look: LookPreset): LookPreset {
  return { ...look };
}

/**
 * The look to show: the override when the visitor picked one, otherwise the blend for the time in
 * Hyderabad. Writes into `out` and returns it.
 */
export function resolveLook(
  override: Look | null,
  minutesOfDay: number,
  out: LookPreset,
): LookPreset {
  if (override) return mixLook(PRESETS[override], PRESETS[override], 0, out);
  const { current, next, blend } = lookAt(minutesOfDay);
  return mixLook(PRESETS[current], PRESETS[next], blend, out);
}
