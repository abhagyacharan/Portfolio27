'use client';

import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { RoomStill } from '@/components/site/RoomStill';
import { HOME_PAD } from '@/components/site/home/HomeSection';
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
 * "Step into my room": a quiet card, the room's still in a framed thumbnail beside the line and a
 * note. A real link to /room (works without JavaScript; modifier and middle clicks open a tab). A
 * plain click opens the room in place: the room stage grows the thumbnail (`data-room-photo`) to
 * the full screen, and zooming out of the room shrinks it back into the thumbnail.
 */
export function RoomPrompt({ label, note, href = '/room', className }: RoomPromptProps) {
  const open = useRoomTrigger();
  return (
    <div className={HOME_PAD}>
      <Link
        href={href}
        // The room opens in place; nothing to prefetch.
        prefetch={false}
        data-room-prompt=""
        data-room-trigger=""
        onClick={(event) => open(event)}
        className={cn(
          'group flex flex-col gap-5 rounded-lg border border-line bg-surface-alt p-4 text-ink no-underline',
          'transition-colors duration-200 ease-out-soft hover:border-line-strong focus-visible:border-line-strong',
          'desk:flex-row desk:items-center desk:gap-8 desk:p-6',
          className,
        )}
      >
        {/* The thumbnail; the room zooms out of (and back into) this frame. */}
        <span
          data-room-photo=""
          aria-hidden="true"
          className="relative block aspect-[3/2] w-full shrink-0 overflow-hidden rounded-md bg-surface-sunk desk:w-[220px]"
        >
          <span className="absolute inset-0 transition-transform duration-[900ms] ease-out-soft motion-safe:group-hover:scale-[1.04] motion-safe:group-focus-visible:scale-[1.04]">
            <RoomStill alt="" sizes="(min-width: 64rem) 220px, 100vw" />
          </span>
        </span>
        <span className="flex flex-col gap-1.5 px-1 pb-1 desk:p-0">
          <span className="inline-flex items-center gap-2 type-title transition-colors duration-200 ease-out-soft group-hover:text-signal group-focus-visible:text-signal">
            {label}
            <ArrowUpRight
              aria-hidden="true"
              strokeWidth={1.75}
              className="size-5 transition-transform duration-[250ms] ease-out-soft motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5"
            />
          </span>
          <span className="text-base text-ink-soft">{note}</span>
        </span>
      </Link>
    </div>
  );
}
