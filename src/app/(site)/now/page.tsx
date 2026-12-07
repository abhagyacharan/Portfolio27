import type { Metadata } from 'next';
import { PageHeader } from '@/components/site/PageHeader';
import { RoomLink } from '@/components/site/RoomLink';
import { Section } from '@/components/ui';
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
      <PageHeader
        title={page.title}
        intro={page.intro}
        meta={
          <time dateTime={now.updated}>
            {page.updatedLabel} {formatMonthYear(now.updated)}
          </time>
        }
      />
      <RoomLink id="corkboard" />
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
