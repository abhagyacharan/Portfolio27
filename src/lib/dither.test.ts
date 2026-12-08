import { describe, expect, it } from 'vitest';
import {
  bayerThreshold,
  cellSize,
  fbm,
  fieldAt,
  gutterWidth,
  isLit,
  orangeness,
  parseColor,
  PEAK_DENSITY,
  valueNoise,
} from './dither';

describe('bayerThreshold', () => {
  it('uses 16 distinct thresholds inside (0, 1), repeating every 4 cells', () => {
    const seen = new Set<number>();
    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 4; x++) {
        const value = bayerThreshold(x, y);
        expect(value).toBeGreaterThan(0);
        expect(value).toBeLessThan(1);
        expect(bayerThreshold(x + 4, y + 8)).toBe(value);
        seen.add(value);
      }
    }
    expect(seen.size).toBe(16);
  });
});

describe('noise', () => {
  it('is deterministic and stays in [0, 1]', () => {
    for (let i = 0; i < 200; i++) {
      const x = i * 1.37 - 50;
      const y = i * 0.61 + 3;
      expect(valueNoise(x, y)).toBe(valueNoise(x, y));
      const value = fbm(x, y, 3);
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThanOrEqual(1);
    }
  });
});

describe('fieldAt', () => {
  const cells = (t: number, pointer?: Parameters<typeof fieldAt>[3]) => {
    let lit = 0;
    let total = 0;
    for (let y = 0; y < 120; y++) {
      for (let x = 0; x < 80; x++) {
        total++;
        if (isLit(x, y, t, pointer)) lit++;
      }
    }
    return lit / total;
  };

  it('stays in [0, 1] and never exceeds the peak density without the pointer', () => {
    for (let t = 0; t < 30; t += 7) {
      for (let i = 0; i < 300; i++) {
        const value = fieldAt(i % 80, Math.floor(i / 3), t);
        expect(value).toBeGreaterThanOrEqual(0);
        expect(value).toBeLessThanOrEqual(PEAK_DENSITY + 1e-9);
      }
    }
  });

  it('is sparse overall and changes over time', () => {
    expect(cells(5)).toBeLessThan(0.3);
    expect(fieldAt(10, 10, 0)).not.toBe(fieldAt(10, 10, 60));
  });

  it('is brighter near the pointer and unchanged far from it', () => {
    const pointer = { x: 40, y: 60, radius: 35, strength: 1 };
    expect(fieldAt(40, 60, 3, pointer)).toBeGreaterThan(fieldAt(40, 60, 3));
    expect(fieldAt(40, 60, 3, pointer)).toBeGreaterThan(0.4);
    expect(fieldAt(0, 0, 3, pointer)).toBe(fieldAt(0, 0, 3));
    expect(fieldAt(40, 60, 3, { ...pointer, strength: 0 })).toBe(fieldAt(40, 60, 3));
  });
});

describe('orangeness', () => {
  it('mixes both colours across a gutter', () => {
    let orange = 0;
    let blue = 0;
    for (let y = 0; y < 300; y += 3) {
      for (let x = 0; x < 80; x += 3) {
        if (orangeness(x, y, 0) > 0.5) orange++;
        else blue++;
      }
    }
    expect(orange).toBeGreaterThan(0);
    expect(blue).toBeGreaterThan(0);
  });
});

describe('parseColor', () => {
  it('reads hex and rgb()', () => {
    expect(parseColor('#ff4a1c')).toEqual({ r: 255, g: 74, b: 28 });
    expect(parseColor(' #0b6 ')).toEqual({ r: 0, g: 187, b: 102 });
    expect(parseColor('rgb(11, 99, 206)')).toEqual({ r: 11, g: 99, b: 206 });
    expect(parseColor('red')).toBeNull();
  });
});

describe('cellSize', () => {
  it('keeps 4px dots to a 120px gutter, then grows to 6 and 8', () => {
    expect(cellSize(40)).toBe(4);
    expect(cellSize(120)).toBe(4);
    expect(cellSize(121)).toBe(6);
    expect(cellSize(240)).toBe(6);
    expect(cellSize(320)).toBe(8);
  });
});

describe('gutterWidth', () => {
  it('matches the frame: 20px margins on phones, 40px from 900px, 1280px max', () => {
    expect(gutterWidth(375)).toBe(20);
    expect(gutterWidth(1000)).toBe(40);
    expect(gutterWidth(1280)).toBe(40);
    expect(gutterWidth(1920)).toBe(320);
  });
});
