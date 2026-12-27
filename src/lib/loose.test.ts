import { describe, expect, it } from 'vitest';
import { TRAILS, landAt, poseAt, pushAway, springStep, trailAt } from './loose';

const view = { w: 1440, h: 900 };
const near = {
  anchor: { x: 900, y: 300 },
  slot: { x: 1000, y: 1500 },
  r: 10,
  s: 1.4,
  land: 900,
  w: 290,
  reach: 200,
};
const far = { ...near, slot: { x: 400, y: 4000 }, land: 3400 };

describe('landAt', () => {
  const screen = { h: 900, head: 70 };
  it('is before all of the app is on screen', () => {
    const land = landAt({ top: 1200, bottom: 1900 }, screen);
    expect(land).toBeLessThan(1900 - 900);
    expect(land).toBeGreaterThan(1200 - 900);
  });
  it('is before the top of an app taller than the screen reaches the header', () => {
    expect(landAt({ top: 1200, bottom: 2600 }, screen)).toBeLessThan(1200 - 70);
  });
  it('is never at the very top, where the parts still hang', () => {
    expect(landAt({ top: 100, bottom: 500 }, screen)).toBe(1);
  });
});

describe('poseAt', () => {
  it('hangs at the anchor before any scrolling', () => {
    expect(poseAt(near, 0, view)).toEqual({ x: -100, y: -1200, r: 10, s: 1.4 });
    expect(poseAt(far, 0, view)).toEqual({ x: 500, y: -3700, r: 10, s: 1.4 });
  });
  it('does not stir before the page does, however close its app is', () => {
    const close = { ...near, land: 500 };
    expect(poseAt(close, 0, view)).toEqual({ x: -100, y: -1200, r: 10, s: 1.4 });
  });
  it('is exactly home once its app is in the middle of the screen', () => {
    expect(poseAt(near, 1000, view)).toEqual({ x: 0, y: 0, r: 0, s: 1 });
    expect(poseAt(far, 3600, view)).toEqual({ x: 0, y: 0, r: 0, s: 1 });
  });
  it('drops off the bottom, and only comes back with its app', () => {
    const onScreen = (scroll: number) => far.slot.y + poseAt(far, scroll, view).y - scroll;
    expect(onScreen(1100)).toBeGreaterThan(view.h);
    expect(onScreen(1500)).toBeGreaterThan(view.h);
    expect(onScreen(3200)).toBeLessThan(view.h);
  });
  it('sinks slowly, and the first one can be followed all the way into its app', () => {
    let last = near.anchor.y;
    for (let scroll = 20; scroll <= near.land; scroll += 20) {
      const y = near.slot.y + poseAt(near, scroll, view).y - scroll;
      expect(Math.abs(y - last), `at ${scroll}`).toBeLessThan(45);
      expect(y, `at ${scroll}`).toBeLessThan(view.h);
      last = y;
    }
  });
  it('leaves a narrow screen by the nearest side and comes back in level with its slot', () => {
    const phone = { w: 390, h: 750 };
    for (const [x, left] of [
      [300, false],
      [100, true],
    ] as const) {
      const part = { ...near, anchor: { x, y: 700 }, slot: { x: 195, y: 1700 }, land: 1500 };
      const leaving = poseAt(part, 560, phone);
      expect(leaving.y).toBe(-1000);
      const waiting = poseAt(part, 700, phone);
      expect(waiting.y).toBe(0);
      for (const pose of [leaving, waiting]) expect(195 + pose.x < 0).toBe(left);
      expect(poseAt(part, 1500, phone)).toEqual({ x: 0, y: 0, r: 0, s: 1 });
    }
  });
});

describe('pushAway', () => {
  it('pushes away from the cursor, and not at all from afar', () => {
    expect(pushAway({ x: 100, y: 0 }, { x: 0, y: 0 }).x).toBeGreaterThan(0);
    expect(pushAway({ x: 500, y: 0 }, { x: 0, y: 0 })).toEqual({ x: 0, y: 0 });
  });
});

describe('springStep', () => {
  it('settles on its target', () => {
    let value = 0;
    let speed = 0;
    for (let i = 0; i < 240; i += 1) [value, speed] = springStep(value, speed, 100, 1 / 120);
    expect(value).toBeCloseTo(100, 1);
  });
});

describe('trailAt', () => {
  const screen = { ...view, lane: { x: 1230, room: 380 } };
  const steps = Array.from({ length: 91 }, (_, i) => i * 20);
  const at = (id: string, part: typeof near, scroll: number) => {
    const pose = trailAt(part, scroll, screen, TRAILS[id]!);
    return { ...pose, top: part.slot.y + pose.y - scroll };
  };
  it('starts where the part hangs and ends in its slot', () => {
    for (const [id, trail] of Object.entries(TRAILS)) {
      const part = 'lane' in trail ? near : far;
      const { anchor, slot } = part;
      const hung = { x: anchor.x - slot.x, y: anchor.y - slot.y, r: 10, s: 1.4 };
      expect(at(id, part, 0)).toMatchObject(hung);
      expect(at(id, part, part.land)).toMatchObject({ x: 0, y: 0, r: 0, s: 1 });
    }
  });
  it('keeps the parts of the first app on screen all the way down to it', () => {
    for (const id of ['ledge-safe', 'ledge-mood', 'ledge-plus']) {
      for (const scroll of steps.filter((step) => step <= near.land)) {
        const { top } = at(id, near, scroll);
        expect(top, `${id} at ${scroll}`).toBeGreaterThan(100);
        expect(top, `${id} at ${scroll}`).toBeLessThan(view.h - 40);
      }
    }
  });
  it('lets the others fall one after the other, from the last project to the first', () => {
    const gone = ['calorease-dish', 'mockr-answer', 'trackr-streak', 'trackr-pr'].map((id) =>
      steps.find((scroll) => at(id, far, scroll).top > view.h + far.reach),
    );
    expect(gone).toEqual([...gone].sort((a, b) => a! - b!));
    expect(new Set(gone).size).toBe(4);
  });
  it('has them lying at their own app before it is all on screen', () => {
    const { top, x, y } = at('trackr-streak', far, far.land - view.h * 0.55);
    expect(top).toBeLessThan(view.h);
    expect(Math.hypot(x, y)).toBeGreaterThan(100);
  });
});
