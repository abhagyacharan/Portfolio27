/*
 * A tiny tween, matching gsap's `quickTo` semantics without gsap: retargeting starts a new tween
 * from the CURRENT animated value, so rapid retargets (a moving pointer) glide instead of jumping.
 * Tweens are mutable objects so a frame loop can step them without allocating.
 */

export type Ease = (t: number) => number;

/** gsap "power2.out": 1 - (1 - t)^2. */
export const power2Out: Ease = (t) => 1 - (1 - t) * (1 - t);

/** gsap "power3.out": 1 - (1 - t)^3. */
export const power3Out: Ease = (t) => 1 - (1 - t) * (1 - t) * (1 - t);

export type Tween = {
  /** The latest animated value. */
  value: number;
  from: number;
  to: number;
  /** Start time, ms. */
  start: number;
  /** Duration, ms. */
  duration: number;
  ease: Ease;
};

export function createTween(value = 0): Tween {
  return { value, from: value, to: value, start: 0, duration: 0, ease: power2Out };
}

/** Start a new tween from the current value to `to` (`seconds` like gsap; `now` in ms). */
export function retarget(tween: Tween, to: number, now: number, seconds: number, ease: Ease): void {
  tween.from = tween.value;
  tween.to = to;
  tween.start = now;
  tween.duration = seconds * 1000;
  tween.ease = ease;
}

/** Jump to `to` with no animation. */
export function snap(tween: Tween, to: number): void {
  tween.value = to;
  tween.from = to;
  tween.to = to;
  tween.duration = 0;
}

/**
 * Advance to time `now` (ms). Writes `tween.value` and returns true while the tween still has
 * frames to run; at the end the value is exactly `to`.
 */
export function step(tween: Tween, now: number): boolean {
  const elapsed = now - tween.start;
  if (tween.duration <= 0 || elapsed >= tween.duration) {
    tween.value = tween.to;
    return false;
  }
  const t = elapsed <= 0 ? 0 : elapsed / tween.duration;
  tween.value = tween.from + (tween.to - tween.from) * tween.ease(t);
  return true;
}
