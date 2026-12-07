import { describe, expect, it } from 'vitest';
import { STILL_SIZE, coverPosition, isInside, labelSide } from './still';

describe('coverPosition', () => {
  it('maps percentages directly when the container has the image aspect', () => {
    expect(coverPosition({ x: 25, y: 50 }, { width: 800, height: 500 })).toEqual({
      left: 200,
      top: 250,
    });
  });

  it('crops top and bottom in a wider container', () => {
    // 1000×400: scale = max(1000/1600, 400/1000) = 0.625 → image 1000×625, 112.5 px cut off top.
    const pos = coverPosition({ x: 50, y: 50 }, { width: 1000, height: 400 });
    expect(pos.left).toBeCloseTo(500);
    expect(pos.top).toBeCloseTo(200);
    const top = coverPosition({ x: 0, y: 0 }, { width: 1000, height: 400 });
    expect(top.top).toBeCloseTo(-112.5);
  });

  it('crops the sides in a taller container (phone)', () => {
    // 390×600: scale = max(390/1600, 600/1000) = 0.6 → image 960×600, 285 px cut off each side.
    const pos = coverPosition({ x: 69.5, y: 33.8 }, { width: 390, height: 600 });
    expect(pos.left).toBeCloseTo(-285 + 0.695 * 960);
    expect(pos.top).toBeCloseTo(0.338 * 600);
  });

  it('uses the still size by default', () => {
    expect(STILL_SIZE).toEqual({ width: 1600, height: 1000 });
  });

  it('does not divide by zero before the container is measured', () => {
    expect(coverPosition({ x: 50, y: 50 }, { width: 0, height: 0 })).toEqual({ left: 0, top: 0 });
  });
});

describe('isInside', () => {
  const box = { width: 100, height: 50 };
  it('respects the margin', () => {
    expect(isInside({ left: 50, top: 25 }, box, 8)).toBe(true);
    expect(isInside({ left: 4, top: 25 }, box, 8)).toBe(false);
    expect(isInside({ left: 50, top: 49 }, box, 8)).toBe(false);
    expect(isInside({ left: -1, top: 10 }, box)).toBe(false);
  });
});

describe('labelSide', () => {
  it('puts the label right of the dot unless it would run off the right edge', () => {
    expect(labelSide(100, 1000)).toBe('right');
    expect(labelSide(900, 1000)).toBe('left');
  });

  it('keeps it right on canvases too narrow for either side', () => {
    expect(labelSide(100, 200)).toBe('right');
  });
});
