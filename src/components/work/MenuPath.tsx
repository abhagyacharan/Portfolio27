'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronRight, MousePointer2 } from 'lucide-react';
import type { Demos } from '@/content/demos';
import { cn } from '@/lib/cn';
import { headingFor, type Point } from '@/lib/details';
import { Below } from './Details';

/** The item to start from. */
const START = 1;
/** A pointer that rests on another item for this long does mean it. */
const REST_MS = 350;
const TRIP_MS = 1300;
const STAY_MS = 1500;

const within = (box: DOMRect, [x, y]: Point) =>
  x >= box.left && x <= box.right && y >= box.top && y <= box.bottom;

const triangle = (box: DOMRect, ...corners: Point[]) =>
  corners.map(([x, y]) => `${x - box.left},${y - box.top}`).join(' ');

/**
 * A menu that opens another beside it. The straight way there crosses other items: most menus switch to
 * those, this one sees where the pointer is going, and draws it. Without a mouse a pointer goes by itself.
 */
export function MenuPath({ copy }: { copy: Demos['belief']['menu'] }) {
  const [mine, setMine] = useState(false);
  const [open, setOpen] = useState(-1);
  const [over, setOver] = useState(-1);
  const [shape, setShape] = useState('');
  const [end, setEnd] = useState<'right' | 'wrong' | null>(null);
  const [alone, setAlone] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const main = useRef<HTMLDivElement>(null);
  const sub = useRef<HTMLDivElement>(null);
  const ghost = useRef<HTMLSpanElement>(null);
  const now = useRef({ open: -1, from: null as Point | null, rest: 0 });

  const pick = useCallback((item: number, at: Point) => {
    clearTimeout(now.current.rest);
    now.current.open = item;
    now.current.from = at;
    setOpen(item);
  }, []);

  const reset = useCallback(() => {
    clearTimeout(now.current.rest);
    now.current = { open: -1, from: null, rest: 0 };
    setOpen(-1);
    setOver(-1);
    setShape('');
    setEnd(null);
  }, []);

  const move = useCallback(
    (at: Point) => {
      const state = now.current;
      const [box, menu, next] = [stage, main, sub].map((ref) =>
        ref.current!.getBoundingClientRect(),
      ) as [DOMRect, DOMRect, DOMRect];
      if (state.open >= 0 && within(next, at)) {
        clearTimeout(state.rest);
        const items = copy.items[state.open]!.items;
        const item = Math.min(
          items.length - 1,
          Math.floor(((at[1] - next.top) / next.height) * items.length),
        );
        setOver(item);
        setShape('');
        if (item === items.length - 1) setEnd(state.open === START ? 'right' : 'wrong');
        return;
      }
      setOver(-1);
      if (!within(menu, at)) return setShape('');
      const count = copy.items.length;
      const item = Math.min(count - 1, Math.floor(((at[1] - menu.top) / menu.height) * count));
      const corners: [Point, Point] = [
        [next.left, next.top],
        [next.left, next.bottom],
      ];
      if (!mine || state.open < 0 || item === state.open) pick(item, at);
      else {
        clearTimeout(state.rest);
        if (!headingFor(state.from!, ...corners, at)) pick(item, at);
        else state.rest = window.setTimeout(() => pick(item, at), REST_MS);
      }
      setShape(mine ? triangle(box, state.from!, ...corners) : '');
    },
    [copy, mine, pick],
  );

  useEffect(() => () => clearTimeout(now.current.rest), []);

  // On a touch screen a pointer goes there by itself, while it is on the screen.
  useEffect(() => {
    if (!matchMedia('(hover: none)').matches) return;
    let frame = 0;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let since = performance.now();
    const step = (time: number) => {
      const menu = main.current?.getBoundingClientRect();
      const next = sub.current?.getBoundingClientRect();
      const box = stage.current?.getBoundingClientRect();
      if (!menu || !next || !box || !ghost.current) return;
      if (time - since > TRIP_MS + STAY_MS) {
        since = time;
        reset();
      }
      const t = Math.min(1, Math.max(0, (time - since) / TRIP_MS));
      const rows = copy.items.length;
      const a: Point = [
        menu.left + menu.width * 0.45,
        menu.top + (menu.height * (START + 0.5)) / rows,
      ];
      const b: Point = [next.left + next.width * 0.45, next.bottom - next.height / rows / 2];
      const along = (part: number): Point => [
        a[0] + (b[0] - a[0]) * part,
        a[1] + (b[1] - a[1]) * part,
      ];
      const show = ([x, y]: Point) => {
        ghost.current!.style.transform = `translate(${x - box.left}px, ${y - box.top}px)`;
      };
      if (still) {
        // The whole way at once: only how it ends, and the way it thought of.
        for (let i = 0; i <= 40; i += 1) move(along(i / 40));
        show(b);
        if (mine)
          setShape(
            triangle(box, now.current.from!, [next.left, next.top], [next.left, next.bottom]),
          );
        return;
      }
      show(along(t));
      move(along(t));
      frame = requestAnimationFrame(step);
    };
    const seen = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (!entry?.isIntersecting) return;
      since = performance.now();
      setAlone(true);
      reset();
      frame = requestAnimationFrame(step);
    });
    seen.observe(stage.current!);
    return () => {
      cancelAnimationFrame(frame);
      seen.disconnect();
    };
  }, [copy, mine, move, reset]);

  const say =
    end === 'wrong'
      ? copy.wrong
      : end === 'right'
        ? mine
          ? copy.stayed
          : copy.around
        : alone
          ? copy.watch
          : mine
            ? copy.again
            : copy.start;
  const shown = copy.items[Math.max(0, open)]!;

  return (
    <>
      <div
        ref={stage}
        role="img"
        aria-label={copy.label}
        className="relative flex h-[11.2em] items-center justify-between select-none"
        onPointerMove={(event) =>
          event.pointerType === 'mouse' && !alone && move([event.clientX, event.clientY])
        }
        onPointerLeave={() => {
          clearTimeout(now.current.rest);
          setShape('');
        }}
      >
        <div ref={main} className="menu-card">
          {copy.items.map(({ name }, index) => (
            <span key={name} data-on={index === open ? '' : undefined}>
              {name}
              <ChevronRight aria-hidden="true" className="size-[1.1em]" strokeWidth={2.5} />
            </span>
          ))}
        </div>
        <div ref={sub} className={cn('menu-card', open < 0 && 'invisible')}>
          {shown.items.map((name, index) => (
            <span key={name} data-on={index === over ? '' : undefined}>
              {name}
            </span>
          ))}
        </div>
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 size-full overflow-visible"
        >
          <polygon
            points={shape}
            className="fill-orange/35 stroke-orange"
            strokeWidth={2}
            strokeLinejoin="round"
          />
        </svg>
        <span
          ref={ghost}
          aria-hidden="true"
          className={cn('pointer-events-none absolute top-0 left-0', !alone && 'hidden')}
        >
          <MousePointer2 className="size-6 fill-mockr-ink text-on-field" strokeWidth={1.75} />
        </span>
      </div>
      <Below say={say}>
        <div className="flex rounded-full bg-mockr-ink/25 p-[0.22em]">
          {[copy.most, copy.mine].map((name, index) => (
            <button
              key={name}
              type="button"
              aria-pressed={mine === (index === 1)}
              onClick={() => {
                reset();
                setMine(index === 1);
              }}
              className={cn(
                'relative h-[2.1em] cursor-pointer rounded-full px-[0.95em] font-semibold whitespace-nowrap transition-colors duration-200 before:absolute before:inset-x-0 before:-inset-y-1.5',
                mine === (index === 1) ? 'bg-on-field text-mockr-ink' : 'text-on-field',
              )}
            >
              {name}
            </button>
          ))}
        </div>
      </Below>
    </>
  );
}
