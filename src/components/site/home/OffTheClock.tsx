'use client';

import type { MouseEvent } from 'react';
import Link from 'next/link';
import type { RoomUi } from '@/content/schemas';
import { ROOM_ELEMENT_ID, roomIdForHref } from '@/lib/room/links';
import { isPhoneWidth } from '@/lib/room/layout';
import { useRoomStore } from '@/room/store';

type Item = { label: string; hint: string; href: string };

/**
 * The 2×2 grid of section links. With the room on the page a tile opens its panel instead of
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
    if (isPhoneWidth(window.innerWidth)) room.scrollIntoView({ block: 'start' });
    useRoomStore.getState().open(id, event.currentTarget);
  };

  return (
    <ul className="grid grid-cols-2 gap-2.5">
      {items.map((item) => (
        <li key={item.href} className="flex">
          <Link
            href={item.href}
            onClick={(event) => onClick(event, item.href)}
            className="w-full card-hover rounded-md border border-line bg-surface-1 px-3.5 pt-3.5 pb-3 text-ink no-underline"
          >
            <b className="block text-sm font-medium">{item.label}</b>
            <span className="mt-0.5 block text-xs text-muted">{item.hint}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
