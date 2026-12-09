import { Cell, Cells, Field, PillLink, Section } from '@/components/ui';
import type { Pages } from '@/content';
import { AccentTitle } from './AccentTitle';

/** A door ajar, drawn in the field's on-field colour (the tokens switch inside the field). */
function Door() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 140"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-full max-w-[150px] desk:max-w-[220px]"
    >
      <path d="M62 30 L90 20 L90 130 L62 124 Z" className="fill-surface-alt" stroke="none" />
      <path d="M30 130 V20 H90 V130" className="stroke-line-strong" strokeWidth={1.25} />
      <path d="M30 20 L62 30 L62 124 L30 130 Z" className="stroke-ink" strokeWidth={1.25} />
      <circle cx="56" cy="78" r="1.75" className="fill-ink" />
      <path d="M8 130 H112" className="stroke-line" strokeWidth={1} />
    </svg>
  );
}

/** The 404 page on the grid: the message and two ways out beside the blue field with the door. */
export function NotFoundContent({ page }: { page: Pages['notFound'] }) {
  return (
    <Section marks className="flex flex-1 flex-col">
      <Cells cols="wide" className="flex-1">
        <Cell
          pad="none"
          className="flex flex-col justify-center gap-6 px-6 pt-14 pb-12 desk:px-10 desk:py-28"
        >
          <h1 className="type-display-l">
            <AccentTitle title={page.title} rise />
          </h1>
          <p className="max-w-[44ch] type-body text-muted">{page.intro}</p>
          <div className="mt-2 flex flex-wrap gap-2.5">
            <PillLink href="/" variant="solid" size="md">
              {page.homeLabel}
            </PillLink>
            <PillLink href="/#projects" size="md">
              {page.projectsLabel}
            </PillLink>
          </div>
        </Cell>
        <Field pad="lg" className="flex min-h-[260px] items-center justify-center">
          <Door />
        </Field>
      </Cells>
    </Section>
  );
}
