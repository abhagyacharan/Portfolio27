'use client';

import Image from 'next/image';
import { type CSSProperties, useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/cn';
import { fillTemplate } from '@/lib/template';

type Shot = { src: string; alt: string; width: number; height: number };

type ScreenshotStripProps = {
  shots: Shot[];
  /** `shot` names a dot: "Screenshot {at} of {of}". */
  labels: { region: string; previous: string; next: string; shot: string };
};

/** How much of a screenshot has to be on screen for its dot to be lit. */
const SEEN = 0.6;

/**
 * A project's screenshots in one row at the same height, wide desktop shots beside tall phone
 * ones. The row scrolls sideways and snaps to each shot (swipe, trackpad, shift + wheel, the
 * arrow keys once focused). The bar under it says how many there are and which are on screen: a dot
 * for each to go to it, and an arrow at either end.
 */
export function ScreenshotStrip({ shots, labels }: ScreenshotStripProps) {
  const rowRef = useRef<HTMLUListElement | null>(null);
  /** The first and the last shot on screen. */
  const [seen, setSeen] = useState({ first: 0, last: 0 });

  const update = useCallback(() => {
    const row = rowRef.current;
    if (!row) return;
    const view = row.getBoundingClientRect();
    const parts = [...row.children].map((shot) => {
      const box = shot.getBoundingClientRect();
      const width = Math.min(box.right, view.right) - Math.max(box.left, view.left);
      return width / Math.min(box.width, view.width);
    });
    const most = Math.max(...parts);
    const lit = parts.flatMap((part, index) => (part >= Math.min(SEEN, most) ? [index] : []));
    const next = { first: lit[0] ?? 0, last: lit.at(-1) ?? 0 };
    setSeen((now) => (now.first === next.first && now.last === next.last ? now : next));
  }, []);

  useEffect(() => {
    update();
    const row = rowRef.current;
    if (!row) return;
    const observer = new ResizeObserver(update);
    observer.observe(row);
    return () => observer.disconnect();
  }, [update]);

  const goTo = (index: number) => {
    const row = rowRef.current;
    const shot = row?.children[index] as HTMLElement | undefined;
    if (!row || !shot) return;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    row.scrollTo({
      left: shot.offsetLeft - parseFloat(getComputedStyle(row).paddingLeft),
      behavior: calm ? 'auto' : 'smooth',
    });
  };

  const arrow = (label: string, to: number, Icon: typeof ChevronLeft) => {
    const off = to < 0 || to >= shots.length;
    return (
      <button
        type="button"
        aria-label={label}
        // Not `disabled`: that would drop the keyboard's place at either end.
        aria-disabled={off}
        onClick={() => {
          if (!off) goTo(to);
        }}
        className={cn(
          'grid size-11 place-items-center rounded-full transition-[color,scale] duration-300 ease-spring',
          off ? 'text-muted/40' : 'cursor-pointer text-ink active:scale-85',
        )}
      >
        <Icon aria-hidden="true" className="size-5" strokeWidth={2.25} />
      </button>
    );
  };

  return (
    <div className="relative">
      <ul
        ref={rowRef}
        onScroll={update}
        tabIndex={0}
        aria-label={labels.region}
        className="flex snap-x snap-mandatory scroll-px-(--wrap) [scrollbar-width:none] items-end gap-4 overflow-x-auto overscroll-x-contain wrap pb-4 desk:gap-6 [&::-webkit-scrollbar]:hidden"
      >
        {shots.map((shot, index) => (
          <li key={shot.src} className="shrink-0 snap-start">
            <Image
              src={shot.src}
              alt={shot.alt}
              width={shot.width}
              height={shot.height}
              sizes="(min-width: 1024px) 900px, 90vw"
              priority={index === 0}
              // Phones: 56vw tall, but never wider than the row (wide shots get shorter).
              style={
                {
                  '--fit': `calc((100vw - 2 * var(--gutter)) * ${shot.height / shot.width})`,
                } as CSSProperties
              }
              className="h-[min(56vw,var(--fit))] w-auto max-w-none rounded-[clamp(10px,1.1vw,18px)] bg-sunk outline-[1.5px] -outline-offset-[1.5px] outline-line desk:h-[min(600px,42vw,calc(100svh-var(--header)-112px))]"
            />
          </li>
        ))}
      </ul>
      {shots.length > 1 ? (
        <div className="shot-bar mx-auto mt-1 flex w-fit items-center rounded-full bg-sunk desk:mt-2">
          {arrow(labels.previous, seen.first - 1, ChevronLeft)}
          {shots.map((shot, index) => {
            const on = index >= seen.first && index <= seen.last;
            return (
              <button
                key={shot.src}
                type="button"
                aria-label={fillTemplate(labels.shot, {
                  at: `${index + 1}`,
                  of: `${shots.length}`,
                })}
                aria-current={on ? 'true' : undefined}
                onClick={() => goTo(index)}
                className="group grid h-11 w-6 cursor-pointer place-items-center"
              >
                <span
                  className={cn(
                    'size-2 rounded-full transition-[background-color,scale] duration-300 ease-spring',
                    on ? 'scale-125 bg-ink' : 'bg-line-strong group-hover:bg-muted',
                  )}
                />
              </button>
            );
          })}
          {arrow(labels.next, seen.last + 1, ChevronRight)}
        </div>
      ) : null}
    </div>
  );
}
