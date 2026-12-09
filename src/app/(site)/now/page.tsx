import type { Metadata } from 'next';
import { PageHeader } from '@/components/site/PageHeader';
import { Partition } from '@/components/site/Partition';
import { Cell, Cells, Field, Section } from '@/components/ui';
import { getNow, getPages } from '@/content';
import { Mdx } from '@/content/Mdx';
import { formatMonthYear } from '@/lib/dates';

export function generateMetadata(): Metadata {
  const page = getPages().now;
  return { title: page.name, description: page.intro };
}

export default function NowPage() {
  const page = getPages().now;
  const now = getNow();
  const { footnote } = page;
  const updated = (
    <p className="label">
      <time dateTime={now.updated}>
        {page.updatedLabel} {formatMonthYear(now.updated)}
      </time>
    </p>
  );
  return (
    <>
      <PageHeader title={page.title} intro={page.intro} fill />
      <Partition />
      <Section className="reveal">
        <Cells cols="wide">
          <Field pad="lg" className="desk:py-14">
            <p className="type-headline text-balance">{now.status}</p>
            {/* Phones: the date sits in the blue block instead of a cell of its own. */}
            {/* The dot stays orange on blue here (the field turns `signal` white). */}
            <div className="mt-8 flex items-center gap-3 desk:hidden">
              <span aria-hidden="true" className="status-pulse [--signal:var(--signal-hue)]" />
              <span className="leading-none">{updated}</span>
            </div>
          </Field>
          <Cell pad="lg" className="hidden flex-col justify-end gap-4 desk:flex desk:py-14">
            <span aria-hidden="true" className="status-pulse" />
            {updated}
          </Cell>
        </Cells>
      </Section>
      <Section>
        <Mdx source={now.source} variant="rows" />
      </Section>
      {footnote ? (
        <Section>
          <p className="px-6 py-5 type-body-s text-muted desk:px-10">
            {footnote.before}
            <a
              href={footnote.href}
              className="text-ink underline decoration-line-strong underline-offset-[3px] transition-colors duration-200 ease-out-soft hover:decoration-ink"
            >
              {footnote.link}
            </a>
            {footnote.after}
          </p>
        </Section>
      ) : null}
    </>
  );
}
