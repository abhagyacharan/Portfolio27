import type { ReactNode } from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { Section } from '@/components/ui';
import { getPages } from '@/content';
import type { RoomObjectId } from '@/lib/room/ids';
import { roomFocusHref } from '@/lib/room/links';
import { fillTemplate } from '@/lib/room/template';

type RoomLinkProps = {
  id: RoomObjectId;
  /** Something for the row's right end (a fact about the page), optional. */
  aside?: ReactNode;
};

/**
 * "In the room: the bike": a slim row of the grid under a subpage's header, linking to the page's
 * object in the room with its panel open.
 */
export function RoomLink({ id, aside }: RoomLinkProps) {
  const { roomUi } = getPages();
  return (
    <Section
      as="div"
      band
      className="flex flex-wrap items-center justify-between gap-x-6 px-6 desk:px-10"
    >
      <Link
        href={roomFocusHref(id)}
        className="group inline-flex min-h-12 items-center gap-1.5 text-sm text-muted no-underline transition-colors duration-200 ease-out-soft hover:text-ink"
      >
        {fillTemplate(roomUi.backlink, { thing: roomUi.objects[id].thing })}
        <ArrowUpRight
          aria-hidden="true"
          strokeWidth={1.75}
          className="size-3.5 transition-transform duration-[350ms] ease-out-soft motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5"
        />
      </Link>
      {aside ? <div className="py-3 label">{aside}</div> : null}
    </Section>
  );
}
