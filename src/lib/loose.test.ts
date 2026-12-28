import { describe, expect, it } from 'vitest';
import { TRAILS, edgeAway, landAt, poseAt, pushAway, springStep, trailAt } from './loose';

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
  it('takes the first photo of Life home in one motion: larger on the way, and never at a stop', () => {
    const lead = { ...near, anchor: { x: 1000, y: 280 }, slot: { x: 400, y: 1400 }, lead: true };
    const at = (scroll: number) => {
      const pose = poseAt(lead, scroll, view);
      return { x: lead.slot.x + pose.x, y: lead.slot.y + pose.y - scroll, s: pose.s };
    };
    expect(at(0)).toEqual({ x: 1000, y: 280, s: 1.4 });
    const steps = Array.from({ length: lead.land / 20 }, (_, i) => at((i + 1) * 20));
    const speeds = steps.map((step, i) => {
      const last = i ? steps[i - 1]! : at(0);
      return Math.hypot(step.x - last.x, step.y - last.y) / 20;
    });
    expect(Math.min(...speeds)).toBeGreaterThan(0.35);
    // No jolts either: it only speeds up and slows down gently.
    speeds.slice(1).forEach((speed, i) => expect(Math.abs(speed - speeds[i]!)).toBeLessThan(0.12));
    for (const { y } of steps) {
      expect(y).toBeGreaterThan(view.h * 0.25);
      expect(y).toBeLessThan(view.h);
    }
    expect(Math.max(...steps.map(({ s }) => s))).toBeGreaterThan(1.4);
    expect(poseAt(lead, lead.land, view)).toEqual({ x: 0, y: 0, r: 0, s: 1 });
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

describe('edgeAway', () => {
  const from = (x: number) => edgeAway({ x: 0, y: 0 }, { x, y: 0 }, 400).x;
  it('pushes hardest around the edges, and hardly in the middle or from afar', () => {
    expect(from(-200)).toBeGreaterThan(40);
    expect(from(200)).toBeLessThan(-40);
    expect(Math.abs(from(2))).toBeLessThan(1);
    expect(from(400)).toBe(0);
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
  it('keeps the one that shows the way on screen down to the first app', () => {
    for (const scroll of steps.filter((step) => step <= near.land)) {
      const { top } = at('ledge-plus', near, scroll);
      expect(top, `at ${scroll}`).toBeGreaterThan(100);
      expect(top, `at ${scroll}`).toBeLessThan(view.h - 40);
    }
  });
  it('lets the others go one after the other, in the order they are written', () => {
    const others = Object.entries(TRAILS).filter(([, trail]) => !('lane' in trail));
    const leaving = others.map(([id]) =>
      steps.find((scroll) => {
        const { x, r } = at(id, far, scroll);
        return x !== far.anchor.x - far.slot.x || r !== far.r;
      }),
    );
    expect(leaving).toEqual([...leaving].sort((a, b) => a! - b!));
  });
  it('takes some out by the side they hang on, and brings them back in from there', () => {
    for (const [id, side] of [
      ['ledge-task', -1],
      ['trackr-weight', 1],
    ] as const) {
      const middle = (scroll: number) => far.slot.x + at(id, far, scroll).x;
      const outside = (x: number) => (side < 0 ? x <= -far.reach : x >= view.w + far.reach);
      expect(outside(middle(view.h * 0.7)), id).toBe(true);
      expect(outside(middle(far.land - view.h * 0.6)), id).toBe(true);
      const coming = at(id, far, far.land - view.h * 0.25);
      expect(Math.sign(coming.x), id).toBe(side);
      expect(Math.abs(coming.y), id).toBe(0);
    }
  });
  it('keeps the others out of sight until half a screen before their app is whole', () => {
    for (const id of Object.keys(TRAILS).filter((name) => !/^ledge/.test(name))) {
      const { top, x } = at(id, far, far.land - view.h * 0.53);
      const middle = far.slot.x + x;
      const { reach } = far;
      const out = top >= view.h + reach || middle <= -reach || middle >= view.w + reach;
      expect(out, id).toBe(true);
    }
  });
  it('then moves them all the way home without a stop or a jump', () => {
    for (const id of ['trackr-streak', 'trackr-pr', 'calorease-dish']) {
      const tops = Array.from(
        { length: 20 },
        (_, i) => at(id, far, far.land - view.h * 0.4 * (1 - i / 19)).top,
      );
      for (const [i, top] of tops.entries()) {
        if (i === 0) continue;
        expect(top, id).toBeLessThan(tops[i - 1]!);
        expect(tops[i - 1]! - top, id).toBeLessThan(view.h * 0.12);
      }
    }
  });
});
