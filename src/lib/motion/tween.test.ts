import { describe, expect, it } from 'vitest';
import { createTween, power2Out, power3Out, retarget, snap, step } from './tween';

describe('easing', () => {
  it('starts at 0 and ends at 1', () => {
    for (const ease of [power2Out, power3Out]) {
      expect(ease(0)).toBe(0);
      expect(ease(1)).toBe(1);
    }
  });
  it('matches the gsap power curves', () => {
    expect(power2Out(0.5)).toBeCloseTo(0.75);
    expect(power3Out(0.5)).toBeCloseTo(0.875);
  });
});

describe('tween', () => {
  it('moves from the start value toward the target by the eased fraction', () => {
    const tween = createTween(10);
    retarget(tween, 110, 1000, 0.4, power3Out);
    expect(step(tween, 1200)).toBe(true);
    expect(tween.value).toBeCloseTo(10 + 100 * 0.875);
  });

  it('settles exactly at the target and reports done', () => {
    const tween = createTween(0);
    retarget(tween, 0.3, 0, 0.4, power2Out);
    expect(step(tween, 400)).toBe(false);
    expect(tween.value).toBe(0.3);
    expect(step(tween, 9999)).toBe(false);
    expect(tween.value).toBe(0.3);
  });

  it('retargeting mid-tween continues from the current value', () => {
    const tween = createTween(0);
    retarget(tween, 100, 0, 0.4, power3Out);
    step(tween, 100);
    const mid = tween.value;
    expect(mid).toBeGreaterThan(0);
    retarget(tween, 200, 100, 0.4, power3Out);
    expect(tween.from).toBe(mid);
    step(tween, 100);
    expect(tween.value).toBe(mid);
    step(tween, 500);
    expect(tween.value).toBe(200);
  });

  it('does not run before its start time', () => {
    const tween = createTween(5);
    retarget(tween, 9, 100, 0.4, power2Out);
    expect(step(tween, 50)).toBe(true);
    expect(tween.value).toBe(5);
  });

  it('snap jumps with no animation', () => {
    const tween = createTween(0);
    retarget(tween, 50, 0, 1, power2Out);
    snap(tween, 7);
    expect(step(tween, 10)).toBe(false);
    expect(tween.value).toBe(7);
  });

  it('a zero-length tween finishes at once', () => {
    const tween = createTween(0);
    retarget(tween, 3, 0, 0, power2Out);
    expect(step(tween, 0)).toBe(false);
    expect(tween.value).toBe(3);
  });
});
