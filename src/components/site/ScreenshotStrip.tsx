'use client';

import Image from 'next/image';
import { type CSSProperties, useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

type Shot = { src: string; alt: string; width: number; height: number };

type ScreenshotStripProps = {
  shots: Shot[];
  labels: { region: string; previous: string; next: string };
};

function reducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * A project's screenshots in one row at the same height, wide desktop shots beside tall phone
 * ones. The row scrolls sideways and snaps to each shot (swipe, trackpad, shift + wheel, the
 * arrow keys once focused, or the two buttons, which hide at either end).
 */
export function ScreenshotStrip({ shots, labels }: ScreenshotStripProps) {
  const rowRef = useRef<HTMLUListElement | null>(null);
  const [edges, setEdges] = useState({ start: true, end: shots.length < 2 });

  const update = useCallback(() => {
    const row = rowRef.current;
    if (!row) return;
    setEdges({
      start: row.scrollLeft <= 4,
      end: row.scrollLeft + row.clientWidth >= row.scrollWidth - 4,
    });
  }, []);

  useEffect(() => {
    update();
    const row = rowRef.current;
    if (!row) return;
    const observer = new ResizeObserver(update);
    observer.observe(row);
    return () => observer.disconnect();
  }, [update]);

  const step = (direction: 1 | -1) => {
    const row = rowRef.current;
    if (!row) return;
    row.scrollBy({
      left: direction * row.clientWidth * 0.8,
      behavior: reducedMotion() ? 'auto' : 'smooth',
    });
  };

  return (
    <div className="relative">
      <ul
        ref={rowRef}
        onScroll={update}
        tabIndex={0}
        aria-label={labels.region}
        className="flex snap-x snap-mandatory [scrollbar-width:thin] items-end gap-4 overflow-x-auto overscroll-x-contain scroll-smooth pb-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-signal motion-reduce:scroll-auto desk:gap-6"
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
                { '--fit': `calc((100vw - 5.5rem) * ${shot.height / shot.width})` } as CSSProperties
              }
              className="h-[min(56vw,var(--fit))] w-auto max-w-none border border-line bg-surface-alt desk:h-[min(560px,40vw)]"
            />
          </li>
        ))}
      </ul>
      {shots.length > 1 ? (
        <div className="pointer-events-none absolute inset-y-0 right-0 left-0 hidden items-center justify-between px-3 pb-4 desk:flex">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={labels.previous}
            onClick={() => step(-1)}
            className={`pointer-events-auto rounded-full bg-bg transition-opacity duration-200 ${edges.start ? 'invisible opacity-0' : 'opacity-100'}`}
          >
            <ChevronLeft aria-hidden="true" strokeWidth={1.75} />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={labels.next}
            onClick={() => step(1)}
            className={`pointer-events-auto rounded-full bg-bg transition-opacity duration-200 ${edges.end ? 'invisible opacity-0' : 'opacity-100'}`}
          >
            <ChevronRight aria-hidden="true" strokeWidth={1.75} />
          </Button>
        </div>
      ) : null}
    </div>
  );
}
