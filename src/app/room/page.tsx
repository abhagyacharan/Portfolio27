import type { Metadata } from 'next';
import { ArrowLeft } from 'lucide-react';
import { RoomStill } from '@/components/site/RoomStill';
import { AccentTitle } from '@/components/site/AccentTitle';
import { GlassCard, PillLink } from '@/components/ui';
import { getPages } from '@/content';

export function generateMetadata(): Metadata {
  const page = getPages().room;
  return { title: page.name, description: page.intro };
}

export default function RoomPage() {
  const page = getPages().room;
  return (
    <main id="main" className="relative h-dvh min-h-[520px] overflow-hidden bg-bg">
      <RoomStill alt={page.imageAlt} sizes="100vw" preload />
      <GlassCard
        elevation="panel"
        className="absolute inset-x-3 bottom-3 flex flex-col gap-3 rounded-lg p-6 desk:inset-x-auto desk:bottom-8 desk:left-8 desk:max-w-[460px] desk:p-8"
      >
        <h1 className="rise text-[34px] leading-[1.1] font-medium tracking-[-0.03em] desk:text-[44px]">
          <AccentTitle title={page.title} />
        </h1>
        <p className="text-muted">{page.intro}</p>
        <PillLink href="/" variant="solid" size="md" className="mt-2 self-start">
          <ArrowLeft aria-hidden="true" />
          {page.homeLabel}
        </PillLink>
      </GlassCard>
    </main>
  );
}
