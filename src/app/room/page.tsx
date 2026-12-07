import type { Metadata } from 'next';
import { ArrowLeft } from 'lucide-react';
import { RoomStill } from '@/components/site/RoomStill';
import { AccentTitle } from '@/components/site/AccentTitle';
import { PillLink } from '@/components/ui';
import { getPages } from '@/content';
import { LiveRoom } from '@/room/LiveRoom';

export function generateMetadata(): Metadata {
  const page = getPages().room;
  return { title: page.name, description: page.intro };
}

export default function RoomPage() {
  const pages = getPages();
  const page = pages.room;
  return (
    <main id="main" className="relative h-dvh min-h-[520px] overflow-hidden bg-bg">
      <h1 className="sr-only">
        <AccentTitle title={page.title} />
      </h1>
      <LiveRoom
        copy={pages.roomUi}
        className="absolute inset-0"
        still={<RoomStill alt={page.imageAlt} sizes="100vw" preload />}
      >
        <PillLink
          href="/"
          variant="outline"
          size="sm"
          className="absolute top-[22px] left-[22px] glass"
        >
          <ArrowLeft aria-hidden="true" />
          {pages.roomUi.backToSite}
        </PillLink>
      </LiveRoom>
    </main>
  );
}
