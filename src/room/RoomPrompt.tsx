'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { RoomStill } from '@/components/site/RoomStill';
import { Section } from '@/components/ui';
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
 * "Step into my room": one row of the dashed grid, square like every other cell. The room's
 * still in a square-cornered frame on the left, the line and a note beside it, and the round
 * arrow of the project rows on the right (it fills blue on hover, and the line turns orange).
 *
 * A real link to /room (works without JavaScript; modifier and middle clicks open a tab). A
 * plain click opens the room in place: the room stage grows the frame (`data-room-photo`) to the
 * full screen, and zooming out of the room shrinks it back into the frame. On home the nav's room
 * button zooms from here too.
 */
export function RoomPrompt({ label, note, href = '/room', className }: RoomPromptProps) {
  const open = useRoomTrigger();
  return (
    <Section as="div" className={cn('reveal desk:flex desk:flex-1 desk:flex-col', className)}>
      <Link
        href={href}
        // The room opens in place; nothing to prefetch.
        prefetch={false}
        data-room-prompt=""
        data-room-trigger=""
        onClick={(event) => open(event)}
        className={cn(
          'group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-5 gap-y-5 px-6 py-6 text-ink no-underline',
          'transition-colors duration-300 ease-out-soft hover:bg-surface-alt focus-visible:bg-surface-alt',
          'focus-visible:outline-offset-[-4px] desk:flex-1 desk:grid-cols-[minmax(220px,300px)_minmax(0,1fr)_auto] desk:gap-x-10 desk:px-10 desk:py-6',
        )}
      >
        {/* The frame the room zooms out of (and back into). */}
        <span
          data-room-photo=""
          aria-hidden="true"
          className="relative col-span-2 block aspect-[3/2] w-full overflow-hidden border border-line bg-surface-sunk desk:col-span-1"
        >
          <span className="absolute inset-0 transition-transform duration-[900ms] ease-out-soft motion-safe:group-hover:scale-[1.04] motion-safe:group-focus-visible:scale-[1.04]">
            <RoomStill alt="" sizes="(min-width: 56.25rem) 300px, 100vw" />
          </span>
        </span>
        <span className="flex min-w-0 flex-col gap-1.5">
          <span className="type-title transition-colors duration-200 ease-out-soft group-hover:text-signal group-focus-visible:text-signal">
            {label}
          </span>
          <span className="text-base text-ink-soft">{note}</span>
        </span>
        <span
          aria-hidden="true"
          className="grid size-12 place-items-center rounded-pill border border-line-strong transition-[background-color,border-color,color] duration-[350ms] ease-out-soft group-hover:border-field group-hover:bg-field group-hover:text-on-field group-focus-visible:border-field group-focus-visible:bg-field group-focus-visible:text-on-field"
        >
          <ArrowRight strokeWidth={1.75} className="size-5" />
        </span>
      </Link>
    </Section>
  );
}
