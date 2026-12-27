'use client';

import Image from 'next/image';
import { useState } from 'react';
import type { Demos } from '@/content/demos';

/** This page, day and night, with a line between them to drag (or move with the arrow keys). */
export function PortfolioDemo({ copy }: { copy: Demos['portfolio'] }) {
  const [at, setAt] = useState(58);
  return (
    <div className="split group stage aspect-[4/3] w-full overflow-hidden bg-sunk shadow-lift desk:aspect-[16/9] desk:max-h-[calc(100svh-var(--header)-var(--words)-8px)]">
      <Image
        src={copy.night}
        alt=""
        fill
        sizes="(min-width: 900px) 1400px, 100vw"
        className="object-cover object-left-top"
      />
      <Image
        src={copy.day}
        alt=""
        fill
        sizes="(min-width: 900px) 1400px, 100vw"
        className="object-cover object-left-top"
        style={{ clipPath: `inset(0 ${100 - at}% 0 0)` }}
      />
      {/* One of the two is always the colour of the page: this is its edge. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_0_0_0_1.5px_var(--line-strong)]"
      />
      <input
        type="range"
        min={0}
        max={100}
        step={0.5}
        value={at}
        aria-label={copy.label}
        onChange={(event) => setAt(Number(event.target.value))}
        className="split-range absolute inset-0 z-1 size-full cursor-ew-resize touch-pan-y"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 w-[3px] -translate-x-1/2 bg-ledge-orange"
        style={{ left: `${at}%` }}
      >
        <span className="absolute top-1/2 left-1/2 grid size-14 -translate-1/2 place-items-center rounded-full bg-ledge-orange text-ledge-ink transition-[scale] duration-500 ease-spring group-active:scale-85">
          <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor">
            <path
              d="M9 6 3 12l6 6M15 6l6 6-6 6"
              strokeWidth={2.25}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </span>
    </div>
  );
}
