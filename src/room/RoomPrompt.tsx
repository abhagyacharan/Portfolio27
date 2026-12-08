'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { RoomStill } from '@/components/site/RoomStill';
import { cn } from '@/lib/cn';
import { useRoomTrigger } from './stage/context';

export type RoomPromptProps = {
  /** The one line (`pages.home.roomPrompt`, "Step into the room"). */
  label: string;
  /** Where the room is. */
  href?: string;
  className?: string;
};

/**
 * "Step into the room": a full-width photo cell, the room's still filling it, with the line on a
 * paper chip. A real link to /room (works without JavaScript; modifier and middle clicks open a
 * tab). A plain click opens the room in place: the room stage grows this cell's photo to the full
 * screen (the stage's photo is framed to match it exactly), and zooming out of the room lands
 * back here.
 */
export function RoomPrompt({ label, href = '/room', className }: RoomPromptProps) {
  const open = useRoomTrigger();
  return (
    <Link
      href={href}
      // The room opens in place; nothing to prefetch.
      prefetch={false}
      data-room-prompt=""
      data-room-trigger=""
      onClick={(event) => open(event)}
      className={cn(
        'group relative block aspect-[4/5] w-full overflow-hidden bg-surface-sunk text-ink no-underline',
        'focus-visible:outline-offset-[-4px] desk:aspect-[16/7]',
        className,
      )}
    >
      {/* The photo; a slow lift on hover (the stage measures it, so the zoom still matches). */}
      <span
        aria-hidden="true"
        className="absolute inset-0 transition-transform duration-[900ms] ease-out-soft motion-safe:group-hover:scale-[1.03] motion-safe:group-focus-visible:scale-[1.03]"
      >
        <RoomStill alt="" sizes="(min-width: 80rem) 1280px, 100vw" />
      </span>
      <span className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-4 rounded-pill bg-bg py-2 pr-2 pl-5 desk:inset-x-auto desk:bottom-8 desk:left-8 desk:gap-10 desk:pl-7">
        <span className="type-title transition-colors duration-200 ease-out-soft desk:group-hover:text-signal desk:group-focus-visible:text-signal">
          {label}
        </span>
        <span
          aria-hidden="true"
          className="grid size-12 shrink-0 place-items-center rounded-pill border border-line-strong transition-[background-color,border-color,color,rotate] duration-[350ms] ease-out-soft group-hover:border-ink group-hover:bg-ink group-hover:text-bg group-focus-visible:border-ink group-focus-visible:bg-ink group-focus-visible:text-bg motion-safe:group-hover:-rotate-45 motion-safe:group-focus-visible:-rotate-45"
        >
          <ArrowRight strokeWidth={1.75} className="size-5" />
        </span>
      </span>
    </Link>
  );
}
