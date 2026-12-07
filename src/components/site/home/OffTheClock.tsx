'use client';

import type { MouseEvent } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { RoomUi } from '@/content/schemas';
import { cn } from '@/lib/cn';
import { ROOM_ELEMENT_ID, roomIdForHref } from '@/lib/room/links';
import { isPhoneWidth } from '@/lib/room/layout';
import { useRoomStore } from '@/room/store';

type Item = { label: string; hint: string; href: string };

/* A checkerboard of quiet fills: grey band, outline, outline, grey band. */
const FILLS = [
  'border-transparent bg-surface-alt',
  'border-line-strong',
  'border-line-strong',
  'border-transparent bg-surface-alt',
];

/**
 * The 2×2 Bento of section tiles. With the room on the page a tile opens its panel instead of
 * navigating (without JS, or with a modifier key held, it is a plain link).
 */
export function OffTheClock({ items, objects }: { items: Item[]; objects: RoomUi['objects'] }) {
  const onClick = (event: MouseEvent<HTMLAnchorElement>, href: string) => {
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const id = roomIdForHref(href, objects);
    const room = document.getElementById(ROOM_ELEMENT_ID);
    if (!id || !room) return;
    event.preventDefault();
    // Phones: the room is below the text. Desktop: the sticky room is pushed up by its caption
    // near the end of the page, which would hide the top of the panel under the header.
    const headerSpace = parseFloat(getComputedStyle(room).scrollMarginTop) || 0;
    if (isPhoneWidth(window.innerWidth) || room.getBoundingClientRect().top < headerSpace - 1) {
      room.scrollIntoView({ block: 'start' });
    }
    useRoomStore.getState().open(id, event.currentTarget);
  };

  return (
    <ul className="grid grid-cols-2 gap-3">
      {items.map((item, index) => (
        <li key={item.href} className="flex">
          <Link
            href={item.href}
            onClick={(event) => onClick(event, item.href)}
            className={cn(
              'group flex min-h-32 w-full flex-col justify-between gap-6 rounded-md border p-4 text-ink no-underline transition-[translate,rotate,border-color] duration-[450ms] ease-out-soft hover:border-ink motion-safe:hover:-translate-y-1.5 motion-safe:hover:-rotate-[0.5deg] desk:p-5',
              FILLS[index % FILLS.length],
            )}
          >
            <b className="text-[22px] leading-none font-semibold tracking-[-0.03em]">
              {item.label}
            </b>
            <span className="flex items-center justify-between gap-2">
              <span className="label">{item.hint}</span>
              <ArrowRight
                aria-hidden="true"
                strokeWidth={1.75}
                className="size-4 shrink-0 transition-[rotate] duration-[350ms] ease-out-soft motion-safe:group-hover:-rotate-45"
              />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
