import { describe, expect, it } from 'vitest';
import { headingFor, judge, LOOKS_RIGHT, TRIANGLE } from './details';

describe('headingFor', () => {
  // The submenu stands to the right, from y 0 to 200.
  const way = (x: number, y: number) => headingFor([50, 60], [200, 0], [200, 200], [x, y]);
  it('follows a straight line to any item of the submenu', () => {
    for (const y of [10, 100, 190])
      for (const t of [0, 0.3, 0.7, 1]) expect(way(50 + 150 * t, 60 + (y - 60) * t)).toBe(true);
  });
  it('is over when the pointer goes down or back', () => {
    expect(way(50, 120)).toBe(false);
    expect(way(30, 60)).toBe(false);
  });
});

describe('judge', () => {
  it('knows the eye from the ruler', () => {
    expect(judge(LOOKS_RIGHT)).toEqual({ verdict: 'eye', off: 0 });
    expect(judge([0, 0])).toEqual({ verdict: 'ruler', off: 13 });
    expect(judge([-20, 30]).verdict).toBe('off');
  });
  it('puts the corners equally far from the middle', () => {
    const { width: w, height: h } = TRIANGLE;
    const [dx] = LOOKS_RIGHT;
    expect(Math.abs(Math.hypot(dx - w / 2, h / 2) - Math.hypot(dx + w / 2, 0))).toBeLessThan(0.1);
  });
});
