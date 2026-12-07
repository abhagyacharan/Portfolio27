import { PillLink } from '@/components/ui';
import type { Pages } from '@/content';
import { AccentTitle } from './AccentTitle';

function Door() {
  return (
    <svg
      aria-hidden="true"
      width="120"
      height="140"
      viewBox="0 0 120 140"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M62 30 L90 20 L90 130 L62 124 Z" className="fill-door-fill" stroke="none" />
      <path d="M30 130 V20 H90 V130" className="stroke-door-frame" strokeWidth={1.25} />
      <path d="M30 20 L62 30 L62 124 L30 130 Z" className="stroke-teal" strokeWidth={1.25} />
      <circle cx="56" cy="78" r="1.75" className="fill-teal" />
      <path d="M8 130 H112" className="stroke-line" strokeWidth={1} />
    </svg>
  );
}

export function NotFoundContent({ page }: { page: Pages['notFound'] }) {
  return (
    <div className="flex flex-1 items-center justify-center px-6 pt-12 pb-16 desk:px-8 desk:py-24">
      <div className="flex max-w-[460px] flex-col items-center gap-[18px] text-center">
        <Door />
        <p className="mt-2 label-mono">{page.kicker}</p>
        <h1 className="text-[34px] leading-[1.1] font-medium tracking-[-0.03em] desk:text-[44px]">
          <AccentTitle title={page.title} />
        </h1>
        <p className="text-[17px] text-muted">{page.intro}</p>
        <div className="mt-2.5 flex flex-wrap justify-center gap-2.5">
          <PillLink href="/" variant="solid" size="md">
            {page.homeLabel}
          </PillLink>
          <PillLink href="/projects" size="md">
            {page.projectsLabel}
          </PillLink>
        </div>
      </div>
    </div>
  );
}
