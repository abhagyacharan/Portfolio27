import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { getPages } from '@/content';
import type { RoomObjectId } from '@/lib/room/ids';
import { roomFocusHref } from '@/lib/room/links';
import { fillTemplate } from '@/lib/room/template';

/** "In the room: the bike": a quiet link from a subpage to its object in the room, panel open. */
export function RoomLink({ id, className }: { id: RoomObjectId; className?: string }) {
  const { roomUi } = getPages();
  return (
    <p className={className}>
      <Link
        href={roomFocusHref(id)}
        className="inline-flex items-center gap-1.5 text-sm text-muted no-underline transition-colors duration-200 hover:text-teal"
      >
        {fillTemplate(roomUi.backlink, { thing: roomUi.objects[id].thing })}
        <ArrowUpRight aria-hidden="true" className="size-3.5" />
      </Link>
    </p>
  );
}
