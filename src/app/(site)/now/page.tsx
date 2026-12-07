import type { Metadata } from 'next';
import { PageContainer } from '@/components/site/PageContainer';
import { PageHeader } from '@/components/site/PageHeader';
import { RoomLink } from '@/components/site/RoomLink';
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
    <PageContainer width="narrow">
      <PageHeader
        title={page.title}
        intro={page.intro}
        meta={
          <time dateTime={now.updated}>
            {page.updatedLabel} {formatMonthYear(now.updated)}
          </time>
        }
      />
      <RoomLink id="corkboard" className="mt-6" />
      <Mdx source={now.source} variant="now" className="mt-9 desk:mt-14" />
      {footnote ? (
        <p className="mt-7 text-sm text-muted">
          {footnote.before}
          <a
            href={footnote.href}
            className="text-ink underline decoration-line-strong underline-offset-[3px] transition-colors duration-200 ease-out-soft hover:decoration-ink"
          >
            {footnote.link}
          </a>
          {footnote.after}
        </p>
      ) : null}
    </PageContainer>
  );
}
