/** Where a loose part is, measured from its own slot (px, degrees, times). All zero is docked. */
export type Pose = { x: number; y: number; r: number; s: number };
export type Point = { x: number; y: number };

export const DOCKED: Pose = { x: 0, y: 0, r: 0, s: 1 };

export const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** Slow at both ends. */
export const smooth = (t: number) => t * t * (3 - 2 * t);

/** From 0 to 1, setting off and arriving at these speeds (a cubic Hermite curve). */
const curve = (t: number, off: number, on: number) =>
  t * t * (3 - 2 * t) + off * t * (1 - t) ** 2 + on * t * t * (t - 1);

function mixPose(a: Pose, b: Pose, t: number): Pose {
  return { x: mix(a.x, b.x, t), y: mix(a.y, b.y, t), r: mix(a.r, b.r, t), s: mix(a.s, b.s, t) };
}

/** Where the desktop layout starts (`desk` in globals.css). */
export const WIDE = 900;

export type Flight = {
  /** Centre of the anchor in the hero and of the slot in the app, in page coordinates. */
  anchor: Point;
  slot: Point;
  /** How it hangs in the hero. */
  r: number;
  s: number;
  /** How far down the page it has to be home: see `landAt`. */
  land: number;
  /** How wide its slot is. */
  w: number;
  /** How far past the edge of the screen its middle has to be for none of it to show. */
  reach: number;
  /** The first photo of Life: it is the one to follow. */
  lead?: boolean;
};

/**
 * How a part of Work travels on a wide screen, in shares of the screen's height. They leave one after
 * the other. One goes along in sight all the way to the first app (`lane`). The others leave the hero,
 * by the side they hang on (`side`) or else down, and are gone until the app before theirs is on its
 * way out: then each comes in from outside the screen and goes straight to its place.
 */
export type Trail = {
  /** How far down the page it goes. */
  leave: number;
  /** How long before the last part of its app it is home. Not more than 0.06, except in the first app:
   * the one before it is still on screen then. */
  early: number;
} & (
  | {
      /** Where it travels: how far down the screen, and how far off the middle of the lane (px). */
      lane: Point;
    }
  | {
      /** Left or right; down without it. */
      side?: -1 | 1;
      /** Comes back in from under the screen, not by the side it left by. */
      below?: true;
    }
);
/** Those on the left all leave by the left: the first heading comes up right under them. */
export const TRAILS: Record<string, Trail> = {
  'calorease-dish': { leave: 0.02, early: 0.03, side: -1, below: true },
  'ledge-safe': { leave: 0.05, early: 0.16, side: -1 },
  'trackr-streak': { leave: 0.09, early: 0.06 },
  'mockr-answer': { leave: 0.12, early: 0, side: -1 },
  'trackr-pr': { leave: 0.17, early: 0 },
  'ledge-task': { leave: 0.22, early: 0.09, side: -1 },
  'trackr-weight': { leave: 0.27, early: 0.03, side: 1 },
  'ledge-mood': { leave: 0.32, early: 0.05, side: 1 },
  'ledge-plus': { leave: 0.4, early: 0, lane: { x: 30, y: 0.3 } },
};
/** How much scrolling a photo of Life takes to sink off the screen. */
const SINK = 1.05;
/** How much larger the first one gets on its way, and how fast it sets off (1 is its average speed). */
const GROW = 1.28;
const LEAD = 0.7;
/** How much scrolling each leg takes: down or sideways out of the hero, across to the lane, and into
 * the slot. */
const FALL = 0.6;
const SLIDE = 0.36;
const SHIFT = 0.42;
const DOCK = 0.46;

/** The strip of the screen that the first heading leaves free: its middle, and how wide it is. */
export type Lane = { x: number; room: number };

/** Where a part of Work should be at this scroll position, on a wide screen. */
export function trailAt(
  flight: Flight,
  scroll: number,
  view: { w: number; h: number; lane: Lane },
  trail: Trail,
): Pose {
  const { anchor, slot, r, s, w, land } = flight;
  const { h } = view;
  /** A place on the screen, whatever the page does. */
  const onScreen = (x: number, y: number, tilt: number, size: number): Pose => ({
    x: x - slot.x,
    y: y + scroll - slot.y,
    r: tilt,
    s: size,
  });
  const since = scroll / h - trail.leave;
  const dock = smooth(clamp(1 - (land - trail.early * h - scroll) / (DOCK * h)));

  if ('lane' in trail) {
    const { lane } = view;
    const size = Math.min(s, 1, Math.max(0.62, lane.room / w));
    const travelling = mixPose(
      onScreen(anchor.x, anchor.y, r, s),
      onScreen(lane.x + trail.lane.x, trail.lane.y * h, r * 0.7, size),
      smooth(clamp(since / SHIFT)),
    );
    return mixPose(travelling, DOCKED, dock);
  }

  // It lets go of the page a little before it goes, so it is still there when its turn comes.
  if (trail.side) {
    const out = Math.max(0, since / SLIDE);
    if (out < 1) {
      const x = mix(anchor.x, trail.side < 0 ? -flight.reach : view.w + flight.reach, out * out);
      return onScreen(x, anchor.y - scroll * 0.5, r + trail.side * out * out * 14, s);
    }
  } else {
    const fall = Math.max(0, since / FALL);
    if (fall < 1) {
      const held = anchor.y - Math.min(scroll, trail.leave * h) * 0.5;
      const lean = anchor.x < view.w * 0.62 ? -1 : 1;
      return onScreen(
        anchor.x + lean * fall * fall * view.w * 0.03,
        held + fall * fall * h * 1.25,
        r + lean * fall * fall * 40,
        s,
      );
    }
  }
  const outside: Pose =
    trail.side && !trail.below
      ? {
          x: (trail.side < 0 ? -flight.reach : view.w + flight.reach) - slot.x,
          y: 0,
          r: trail.side * 8,
          s: 1,
        }
      : { x: 0, y: h + flight.reach + scroll - slot.y, r: r * 1.6, s: 1 };
  return mixPose(outside, DOCKED, dock);
}

/**
 * How far down the page the parts of an app have to be home: just before all of it, words included,
 * is on screen, or, when it is taller than the screen, before its top reaches the header.
 */
export function landAt(
  box: { top: number; bottom: number },
  view: { h: number; head: number },
  before = 0.09,
) {
  return Math.max(1, Math.min(box.bottom - view.h, box.top - view.head) - view.h * before);
}

/**
 * Where a part should be at this scroll position: on Life, and on a narrow screen. It sinks slowly down
 * the screen while the page goes by, until it is a little below its slot, and rises into it as its app
 * arrives. The first one (`lead`) stays in sight: it grows as it crosses the screen, and goes home. On a narrow screen, where the words are above and
 * below everything, it leaves by the nearest side, goes down out of sight, and comes back in from there,
 * level with its slot.
 */
export function poseAt(flight: Flight, scroll: number, view: { w: number; h: number }): Pose {
  const { anchor, slot, r, s, land } = flight;
  const hung: Pose = { x: anchor.x - slot.x, y: anchor.y - slot.y, r, s };

  if (view.w < WIDE) {
    const side = anchor.x < view.w / 2 ? -1 : 1;
    // Not before it has been seen, for one that hangs low in the hero.
    const seen = Math.max(0, anchor.y - view.h * 0.6);
    const leg = view.h * 0.42;
    const out = Math.max(0, scroll - seen) / leg;
    if (out < 1) {
      const off = side * out * out;
      return { x: hung.x + off * view.w, y: hung.y, r: r + off * 16, s };
    }
    // Slowly, over most of a screen of scrolling, and never before it has left.
    const start = Math.min(land - 1, Math.max(land - view.h * 0.85, seen + leg));
    const near = smooth(clamp((scroll - start) / (land - start)));
    return mixPose({ x: side * view.w * 1.1, y: 0, r: side * 4, s: 1 }, DOCKED, near);
  }

  if (flight.lead) {
    const t = clamp(scroll / land);
    if (t === 1) return DOCKED;
    // One curve from where it hangs to where it lands, never slowing down on the way. It starts with the
    // page and ends in step with it: by then its place is moving up the screen as fast as the page is.
    const across = curve(t, LEAD, 0);
    const down = mix(anchor.y, slot.y - land, curve(t, 0, 0)) - land * (t * t * t - t * t);
    // Largest a little before half way, where the title has left the most room.
    const swell = Math.sin(Math.PI * t ** 0.85) ** 2;
    const most = Math.min(GROW, (view.w * 0.66) / flight.w / Math.max(s, 1));
    return {
      x: mix(anchor.x, slot.x, across) - slot.x,
      y: down + scroll - slot.y,
      r: r * (1 - across),
      s: mix(s, 1, across) * (1 + Math.max(0, most - 1) * swell),
    };
  }

  /** 0 until its app is near, 1 once it has to be home. */
  const near = smooth(clamp(1 - (land - scroll) / Math.min(view.h * 0.7, land)));
  const side = hung.x >= 0 ? 1 : -1;
  const gone = scroll / (view.h * SINK);
  // It is on its way from the first scroll, and only a little faster at the end.
  const drop = gone * (0.35 + 0.65 * gone);
  const under: Pose = {
    x: side * Math.min(view.w * 0.16, 220),
    y: view.h * 0.3,
    r: r * 1.6 + side * 8,
    s: Math.max(s, 1.12),
  };
  /** 1 once it is over (or under) its slot: from a good while before it has to be home, but never
   * before the page has moved (on a tall screen the first trip is close by). */
  const across =
    smooth(clamp(1 - (land - view.h * 0.3 - scroll) / (view.h * 0.7))) *
    clamp(scroll / (view.h * 0.4));
  const sinking: Pose = {
    x: mix(hung.x + side * drop * view.w * 0.04, under.x, across),
    y: Math.min(hung.y + scroll + drop * view.h * 1.3, under.y),
    r: mix(r + side * Math.min(1, drop) * 24, under.r, across),
    s: mix(s, under.s, across),
  };
  return mixPose(sinking, DOCKED, near);
}

/** How far the cursor pushes something away: strongest close by, nothing past `reach`. */
export function pushAway(at: Point, cursor: Point, reach = 210, force = 54): Point {
  const dx = at.x - cursor.x;
  const dy = at.y - cursor.y;
  const distance = Math.hypot(dx, dy);
  if (distance >= reach || distance === 0) return { x: 0, y: 0 };
  const strength = (1 - distance / reach) * force;
  return { x: (dx / distance) * strength, y: (dy / distance) * strength };
}

/**
 * The same for something large, like a photo: strongest around its edges and nothing right in its middle,
 * where the way out would change from one side to the other at once.
 */
export function edgeAway(at: Point, cursor: Point, reach: number, force = 46): Point {
  const dx = at.x - cursor.x;
  const dy = at.y - cursor.y;
  const distance = Math.hypot(dx, dy);
  if (distance >= reach || distance === 0) return { x: 0, y: 0 };
  const strength = Math.sin((distance / reach) * Math.PI) * force;
  return { x: (dx / distance) * strength, y: (dy / distance) * strength };
}

/** One step of a damped spring; returns the new value and speed. */
export function springStep(
  value: number,
  speed: number,
  target: number,
  dt: number,
  stiffness = 190,
  damping = 21,
): [number, number] {
  const next = speed + (stiffness * (target - value) - damping * speed) * dt;
  return [value + next * dt, next];
}
