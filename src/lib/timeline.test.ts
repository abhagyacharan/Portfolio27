import { describe, expect, it } from 'vitest';
import { SOLID_END, stopsAt } from './timeline';

describe('stopsAt', () => {
  it('spreads the stops over the solid part of the line', () => {
    expect(stopsAt(3)).toEqual([0, 40, 80]);
    expect(stopsAt(5).at(-1)).toBe(SOLID_END);
  });
  it('copes with one and with none', () => {
    expect(stopsAt(1)).toEqual([0]);
    expect(stopsAt(0)).toEqual([]);
  });
});
