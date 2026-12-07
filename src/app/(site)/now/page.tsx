import type { Metadata } from 'next';
import { PageContainer } from '@/components/site/PageContainer';
import { PageHeader } from '@/components/site/PageHeader';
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
        kicker={
          <span className="flex flex-wrap gap-x-3 gap-y-1">
            <span>{page.kicker}</span>
            <span aria-hidden="true">·</span>
            <time dateTime={now.updated} className="text-teal-soft">
              {page.updatedLabel} {formatMonthYear(now.updated)}
            </time>
          </span>
        }
        title={page.title}
        intro={page.intro}
      />
      <Mdx source={now.source} variant="now" className="mt-9 desk:mt-14" />
      {footnote ? (
        <p className="mt-7 text-sm text-muted">
          {footnote.before}
          <a
            href={footnote.href}
            className="text-ink underline decoration-underline underline-offset-[3px] transition-colors duration-200 ease-out-soft hover:decoration-ink"
          >
            {footnote.link}
          </a>
          {footnote.after}
        </p>
      ) : null}
    </PageContainer>
  );
}
