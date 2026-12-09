'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { RoomStill } from '@/components/site/RoomStill';
import { cn } from '@/lib/cn';
import { useRoomTrigger } from './stage/context';

export type RoomPromptProps = {
  /** The line (`pages.home.roomPrompt`, "Step into my room"). */
  label: string;
  /** The short line under it (`pages.home.roomNote`). */
  note: string;
  /** Where the room is. */
  href?: string;
  className?: string;
};

/**
 * The right half of home's first screen: the room's still, large, with the way in under it (the
 * line, a note and the round blue arrow of the site's rows). The whole half is one link to /room
 * (works without JavaScript; modifier and middle clicks open a tab). A plain click opens the room
 * in place: the stage grows this very picture (`data-room-photo`) to the full screen, and zooming
 * out shrinks the room back into it. On home the nav's room button zooms from here too.
 */
export function RoomPrompt({ label, note, href = '/room', className }: RoomPromptProps) {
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
        'group flex w-full min-w-0 flex-col text-ink no-underline focus-visible:outline-offset-[-4px]',
        className,
      )}
    >
      {/* The picture the room zooms out of (and back into). */}
      <span
        data-room-photo=""
        aria-hidden="true"
        className="relative block aspect-[4/3] w-full overflow-hidden bg-surface-sunk desk:aspect-auto desk:min-h-[360px] desk:flex-1"
      >
        <span className="absolute inset-0 transition-transform duration-[1200ms] ease-out-soft motion-safe:group-hover:scale-[1.03] motion-safe:group-focus-visible:scale-[1.03]">
          <RoomStill alt="" sizes="(min-width: 56.25rem) 840px, 100vw" />
        </span>
      </span>
      <span className="flex items-center justify-between gap-6 rule-t px-6 py-5 transition-colors duration-300 ease-out-soft group-hover:bg-surface-alt group-focus-visible:bg-surface-alt desk:px-10 desk:py-6">
        <span className="flex min-w-0 flex-col gap-1">
          <span className="type-title transition-colors duration-200 ease-out-soft group-hover:text-signal group-focus-visible:text-signal">
            {label}
          </span>
          <span className="type-body-s text-ink-soft">{note}</span>
        </span>
        <span
          aria-hidden="true"
          className="grid size-12 shrink-0 place-items-center rounded-pill border border-line-strong transition-[background-color,border-color,color] duration-[350ms] ease-out-soft group-hover:border-field group-hover:bg-field group-hover:text-on-field group-focus-visible:border-field group-focus-visible:bg-field group-focus-visible:text-on-field"
        >
          <ArrowRight strokeWidth={1.75} className="size-5" />
        </span>
      </span>
    </Link>
  );
}
