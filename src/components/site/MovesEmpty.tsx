import { ArrowUpRight } from 'lucide-react';
import { Badge, GlassCard, PillLink } from '@/components/ui';
import { isLiveHref } from '@/lib/links';
import type { Pages } from '@/content';

const ROUTE =
  'M18 78 C 22 60, 14 48, 26 38 S 48 20, 60 24 S 82 30, 80 46 S 66 62, 70 74 S 52 90, 38 84 S 20 90, 18 78 Z';

/** Phase 1 Moves: a "syncing soon" panel and ghost totals. The full Strava view is phase 4. */
export function MovesEmpty({ copy }: { copy: Pages['moves']['empty'] }) {
  return (
    <section aria-label={copy.heading} className="mt-9 flex flex-col gap-5 desk:mt-14">
      <GlassCard
        variant="solid"
        elevation="panel"
        className="flex flex-wrap items-center gap-8 rounded-lg p-6 desk:px-12 desk:py-10"
      >
        <div className="flex shrink grow basis-[320px] flex-col items-start gap-3.5">
          <Badge variant="status">
            <span aria-hidden="true" className="size-1.5 rounded-pill bg-teal shadow-dot" />
            {copy.status}
          </Badge>
          <h2 className="text-3xl leading-[1.2] font-medium tracking-[-0.02em]">{copy.heading}</h2>
          <p className="max-w-[440px] text-muted">{copy.body}</p>
          {copy.cta && isLiveHref(copy.cta.href) ? (
            <PillLink href={copy.cta.href} size="md" className="mt-2">
              {copy.cta.label}
              <ArrowUpRight aria-hidden="true" className="text-teal" />
            </PillLink>
          ) : null}
        </div>
        <div
          aria-hidden="true"
          className="mx-auto aspect-square min-w-[200px] shrink grow-0 basis-[260px]"
        >
          <svg width="100%" height="100%" viewBox="0 0 100 100" fill="none">
            <path
              d={ROUTE}
              className="stroke-teal-route"
              strokeWidth={1.5}
              strokeDasharray="2 4"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
            <circle cx="18" cy="78" r="2" className="fill-teal" />
          </svg>
        </div>
      </GlassCard>
      <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(220px,100%),1fr))] gap-4">
        {copy.totals.map((type) => (
          <li
            key={type}
            className="flex flex-col gap-1.5 rounded-md border border-dashed border-line-dashed px-[22px] py-5"
          >
            <span className="label-mono">{type}</span>
            <span className="tabular text-[32px] leading-[1.2] font-medium tracking-[-0.02em] text-muted">
              <span aria-hidden="true">—</span>
              <span className="sr-only">{copy.noData}</span>{' '}
              <span className="text-[15px]">{copy.unit}</span>
            </span>
            <span className="text-sm text-muted">{copy.period}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
