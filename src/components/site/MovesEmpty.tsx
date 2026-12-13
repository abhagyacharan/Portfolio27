import { ArrowUpRight } from 'lucide-react';
import { Badge, Cell, Cells, Field, PillLink, Section } from '@/components/ui';
import { isLiveHref } from '@/lib/links';
import type { Pages } from '@/content';

const ROUTE =
  'M18 78 C 22 60, 14 48, 26 38 S 48 20, 60 24 S 82 30, 80 46 S 66 62, 70 74 S 52 90, 38 84 S 20 90, 18 78 Z';

/**
 * Moves before the Strava sync (phase 4): the "syncing soon" note beside a dotted route, then the
 * year's totals as stat cells on the page's blue field, waiting for data.
 */
export function MovesEmpty({ copy }: { copy: Pages['moves']['empty'] }) {
  return (
    <>
      <Section aria-labelledby="moves-empty-heading" className="reveal">
        <Cells cols="wide">
          <Cell pad="lg" className="flex flex-col items-start gap-5 desk:py-16">
            <Badge variant="status">
              <span aria-hidden="true" className="status-pulse" />
              {copy.status}
            </Badge>
            {/* Under Life's "Rides and trips" h2. */}
            <h3 id="moves-empty-heading" className="mt-2 type-title">
              {copy.heading}
            </h3>
            <p className="max-w-[46ch] type-body text-muted">{copy.body}</p>
            {copy.cta && isLiveHref(copy.cta.href) ? (
              <PillLink href={copy.cta.href} size="md" className="mt-2">
                {copy.cta.label}
                <ArrowUpRight aria-hidden="true" strokeWidth={1.75} />
              </PillLink>
            ) : null}
          </Cell>
          <Cell pad="lg" aria-hidden="true" className="flex items-center justify-center">
            <svg
              viewBox="0 0 100 100"
              fill="none"
              className="aspect-square w-full max-w-[150px] desk:max-w-[260px]"
            >
              <path
                d={ROUTE}
                className="stroke-muted"
                strokeWidth={1.5}
                strokeDasharray="2 4"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
              <circle cx="18" cy="78" r="2" className="fill-signal" />
            </svg>
          </Cell>
        </Cells>
      </Section>

      <Section className="reveal">
        <Field pad="none">
          <ul className="divide-rule-x grid grid-cols-3">
            {copy.totals.map((type) => (
              <li key={type} className="flex min-w-0 flex-col gap-3 px-4 py-7 desk:p-10 desk:pb-12">
                <span className="label">{type}</span>
                <span className="tabular flex flex-wrap items-baseline gap-x-2">
                  <span aria-hidden="true" className="type-headline">
                    —
                  </span>
                  <span className="sr-only">{copy.noData}</span>
                  <span className="type-body">{copy.unit}</span>
                </span>
                <span className="type-body-s text-muted">{copy.period}</span>
              </li>
            ))}
          </ul>
        </Field>
      </Section>
    </>
  );
}
