import type { Metadata } from 'next';
import { PageHeader } from '@/components/site/PageHeader';
import { RoomLink } from '@/components/site/RoomLink';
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
  return (
    <>
      <PageHeader title={page.title} intro={page.intro} />
      <RoomLink id="corkboard" />
      <Section className="reveal">
        <Cells cols="wide">
          <Field pad="lg" className="desk:py-14">
            <p className="type-headline text-balance">{now.status}</p>
          </Field>
          <Cell pad="lg" className="flex flex-col justify-end gap-4 desk:py-14">
            <span aria-hidden="true" className="status-pulse" />
            <p className="label">
              <time dateTime={now.updated}>
                {page.updatedLabel} {formatMonthYear(now.updated)}
              </time>
            </p>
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
