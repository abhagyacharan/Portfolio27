'use client';

import { useEffect } from 'react';
import {
  DOCKED,
  TRAILS,
  WIDE,
  clamp,
  landAt,
  poseAt,
  pushAway,
  smooth,
  springStep,
  trailAt,
  type Pose,
  type Trail,
} from '@/lib/loose';

type Part = {
  flier: HTMLElement;
  slot: HTMLElement;
  anchor: HTMLElement;
  flight: Parameters<typeof poseAt>[0];
  /** How it travels on a wide screen, if it is one of Work. */
  trail: Trail | undefined;
  /** How far down the page all of its app is on screen. */
  whole: number;
  /** The app it lives in may be drawn smaller to fit the screen (`fit` in globals.css). */
  zoom: number;
  now: Pose;
  speed: Pose;
  docked: boolean;
};
type Letter = {
  initial: HTMLElement;
  mark: HTMLElement;
  /** Top left of the letter in the name (page) and in the header (screen), and how much it shrinks. */
  from: { x: number; y: number };
  to: { x: number; y: number };
  ratio: number;
  /** From where its line nears the header to where the line has gone under it. */
  leave: number;
  land: number;
};

const KEYS = ['x', 'y', 'r', 's'] as const;
const QUIET = { x: 0.1, y: 0.1, r: 0.05, s: 0.001 };
/** Long enough for the parts to have popped in. */
const START_MS = 1700;

/**
 * Runs the loose parts of a page: they hang in the hero, back away from the cursor, and fly home
 * into their apps as the page scrolls (src/lib/loose.ts has the paths). On Work it also takes the
 * initials out of the name into the header, each as its line gets there. It sleeps whenever nothing moves.
 */
export function LooseParts() {
  useEffect(() => {
    const root = document.documentElement;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      // Nothing flies: the header shows the initials once the name has scrolled away.
      const name = document.querySelector('[data-initial]')?.closest('h1');
      if (!name) return;
      const watcher = new IntersectionObserver(([entry]) =>
        root.classList.toggle('name-away', !entry!.isIntersecting),
      );
      watcher.observe(name);
      return () => {
        watcher.disconnect();
        root.classList.remove('name-away');
      };
    }
    let parts: Part[] = [];
    let letters: Letter[] = [];
    let view = { w: 0, h: 0, head: 0, lane: { x: 0, room: 0 } };
    /** Up to here there is something in the air to keep alive. */
    let flying = 0;
    let cursor: { x: number; y: number } | null = null;
    let frame = 0;
    let last = 0;
    let running = false;
    let began = 0;

    const poseOf = (flight: Part['flight'], trail: Part['trail'], top: number) =>
      trail ? trailAt(flight, top, view, trail) : poseAt(flight, top, view);

    const measure = () => {
      const marks = [...document.querySelectorAll<HTMLElement>('[data-mark]')];
      const head = marks[0]?.closest('header')?.offsetHeight ?? 0;
      const w = root.clientWidth;
      // What the first heading leaves free on its right is where the parts of the first app travel.
      const lead = document.querySelector('[data-lane]');
      const words = document.createRange();
      if (lead) words.selectNodeContents(lead);
      const edge = lead ? Math.min(words.getBoundingClientRect().right, w * 0.78) : w * 0.7;
      view = {
        w,
        h: window.innerHeight,
        head,
        lane: { x: (edge + w) / 2, room: w - edge - 40 },
      };
      const top = window.scrollY;
      const centre = (element: HTMLElement) => {
        const box = element.getBoundingClientRect();
        return {
          x: box.left + box.width / 2,
          y: box.top + top + box.height / 2,
          w: box.width,
          h: box.height,
        };
      };
      const known = new Map(parts.map((part) => [part.slot, part]));
      parts = [];
      for (const slot of document.querySelectorAll<HTMLElement>('[data-slot]')) {
        const anchor = document.querySelector<HTMLElement>(`[data-anchor="${slot.dataset.slot}"]`);
        const flier = slot.querySelector<HTMLElement>('[data-flier]');
        if (!anchor || !flier) continue;
        const from = centre(anchor);
        const old = known.get(slot);
        // Not hung in the hero at this screen size: it just stays home.
        if (from.w === 0) {
          flier.style.transform = '';
          flier.classList.remove('afloat');
          continue;
        }
        const style = getComputedStyle(anchor);
        const app = slot.closest('[data-frame]') ?? slot;
        const box = app.getBoundingClientRect();
        const fitted = slot.closest('.fit');
        const picture = anchor.querySelector('.anchor-copy');
        const size = picture ? Number(getComputedStyle(picture).scale) || 1 : 1;
        const trail = w < WIDE ? undefined : TRAILS[slot.dataset.slot!];
        const before = trail ? 0.015 : 0.09;
        const to = centre(slot);
        const flight = {
          anchor: from,
          slot: to,
          w: to.w,
          r: Number(style.getPropertyValue('--r')) || 0,
          // The picture in the hero may be a different width from the real one.
          s: size * (from.w / (to.w || from.w)),
          land: landAt({ top: box.top + top, bottom: box.bottom + top }, view, before),
          reach: Math.hypot(from.w * size, from.h * size) / 2 + 24,
        };
        parts.push({
          flier,
          slot,
          anchor,
          flight,
          zoom: fitted ? Number(getComputedStyle(fitted).zoom) || 1 : 1,
          trail,
          whole: flight.land + view.h * before,
          now: old?.now ?? poseOf(flight, trail, top),
          speed: old?.speed ?? { x: 0, y: 0, r: 0, s: 0 },
          docked: false,
        });
      }

      flying = Math.max(
        view.h,
        ...parts.map(({ trail, flight }) => (trail && 'lane' in trail ? flight.land : 0)),
      );

      const initials = document.querySelectorAll<HTMLElement>('[data-initial]');
      letters = [];
      if (initials.length !== marks.length) return;
      initials.forEach((initial, i) => {
        // Where it belongs, not where its line is on the way in.
        initial.parentElement?.getAnimations().forEach((animation) => animation.finish());
        initial.style.transform = '';
        const big = initial.getBoundingClientRect();
        const small = marks[i]!.getBoundingClientRect();
        const y = big.top + top;
        letters.push({
          initial,
          mark: marks[i]!,
          from: { x: big.left, y },
          to: { x: small.left, y: small.top },
          ratio: small.height / big.height,
          leave: Math.max(0, y - head - big.height * 0.2),
          land: Math.max(1, y - head + big.height),
        });
      });
    };

    const draw = (time: number) => {
      const dt = Math.min(0.05, (time - last) / 1000 || 1 / 60);
      last = time;
      const top = window.scrollY;
      const hovering = top < flying && parts.length > 0;
      let moving = hovering;

      // They drift a little while they hang there.
      const drift = hovering ? Math.min(1, (time - began) / 1500) * 5 : 0;
      parts.forEach((part, index) => {
        const target = poseOf(part.flight, part.trail, top);
        const home = target.x === 0 && target.y === 0;
        const { now, speed, flight } = part;
        if (cursor && !home) {
          const push = pushAway(
            { x: flight.slot.x + target.x, y: flight.slot.y + target.y - top },
            cursor,
          );
          target.x += push.x;
          target.y += push.y;
        }
        // Off screen there is nothing to see: go straight there.
        const seen = (pose: Pose) => {
          const x = flight.slot.x + pose.x;
          const y = flight.slot.y + pose.y - top;
          const { reach } = flight;
          return x > -reach && x < view.w + reach && y > -reach && y < view.h + reach;
        };
        if (!seen(now) && !seen(target)) {
          Object.assign(now, target);
          Object.assign(speed, { x: 0, y: 0, r: 0, s: 0 });
        }
        let still = true;
        for (const key of KEYS) {
          const steps = Math.max(1, Math.ceil(dt / 0.012));
          for (let i = 0; i < steps; i += 1) {
            [now[key], speed[key]] = springStep(now[key], speed[key], target[key], dt / steps);
          }
          if (
            Math.abs(now[key] - target[key]) > QUIET[key] ||
            Math.abs(speed[key]) > QUIET[key] * 8
          ) {
            still = false;
          }
        }
        if (home && still) {
          if (!part.docked) {
            part.docked = true;
            Object.assign(now, DOCKED);
            part.flier.style.transform = '';
            part.flier.classList.remove('afloat');
          }
          return;
        }
        part.docked = false;
        // Less and less of it on the last bit of the way in.
        const loose = Math.min(1, Math.hypot(now.x, now.y) / 80);
        const sway = Math.sin((time - began) / 900 + index * 1.7) * drift * loose;
        part.flier.classList.toggle('afloat', !home);
        part.flier.style.transform = `translate(${(now.x / part.zoom).toFixed(2)}px, ${((now.y + sway) / part.zoom).toFixed(2)}px) rotate(${now.r.toFixed(3)}deg) scale(${now.s.toFixed(4)})`;
        if (!still) moving = true;
      });

      // The letters are the name's own until each is in the header, where the small one takes over.
      for (const { initial, mark, from, to, ratio, leave, land } of letters) {
        const t = smooth(clamp((top - leave) / (land - leave)));
        mark.classList.toggle('here', t === 1);
        initial.classList.toggle('gone', t === 1);
        initial.style.transform =
          t === 0 || t === 1
            ? ''
            : `translate(${((to.x - from.x) * t).toFixed(2)}px, ${((to.y + top - from.y) * t).toFixed(2)}px) scale(${(1 + (ratio - 1) * t).toFixed(4)})`;
      }

      frame = moving ? requestAnimationFrame(draw) : 0;
    };
    const wake = () => {
      if (running && !frame) {
        last = performance.now();
        frame = requestAnimationFrame(draw);
      }
    };
    const remeasure = () => {
      if (!running) return;
      measure();
      wake();
    };

    const start = () => {
      if (running) return;
      window.clearTimeout(timer);
      running = true;
      began = performance.now();
      measure();
      if (parts.length > 0) root.classList.add('parts-loose');
      draw(performance.now());
    };
    const onScroll = () => {
      start();
      wake();
    };
    const onPointer = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      cursor = { x: event.clientX, y: event.clientY };
      if (window.scrollY < flying) wake();
    };
    // Something still in the air takes you to where it lands. Until then it is not a control.
    const onPress = (event: Event) => {
      if ((event.target as Element).closest('[data-flier].afloat')) event.stopPropagation();
    };
    const onClick = (event: MouseEvent) => {
      const flier = (event.target as Element).closest<HTMLElement>('[data-flier].afloat');
      if (!flier) return;
      event.preventDefault();
      event.stopPropagation();
      const part = parts.find((item) => item.flier === flier);
      if (!part) return;
      // All of its app on screen, or, where that is too tall, the part of it this one lives in.
      const top = Math.max(part.whole, part.flight.slot.y - view.h * 0.8);
      window.scrollTo({ top, behavior: 'smooth' });
    };

    const timer = window.setTimeout(start, window.scrollY > 0 ? 0 : START_MS);
    const observer = new ResizeObserver(remeasure);
    observer.observe(document.body);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onPointer, { passive: true });
    window.addEventListener('resize', remeasure);
    document.addEventListener('click', onClick, true);
    document.addEventListener('pointerdown', onPress, true);
    void document.fonts.ready.then(remeasure);
    return () => {
      window.clearTimeout(timer);
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('resize', remeasure);
      document.removeEventListener('click', onClick, true);
      document.removeEventListener('pointerdown', onPress, true);
      root.classList.remove('parts-loose');
      for (const { mark } of letters) mark.classList.remove('here');
      running = false;
    };
  }, []);
  return null;
}
