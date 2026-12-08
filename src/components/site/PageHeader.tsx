import type { ReactNode } from 'react';
import { Cell, Cells, Section } from '@/components/ui';
import type { AccentTitle as AccentTitleValue } from '@/content';
import { cn } from '@/lib/cn';
import { AccentTitle } from './AccentTitle';
import { FillTitle } from './FillTitle';

type PageHeaderProps = {
  title: AccentTitleValue;
  intro: string;
  /** Facts about the page (an updated date), shown as a mono label under the intro. */
  meta?: ReactNode;
  /** A section number with a count, in its own column, only where it carries data:
   *  `(02) Projects · 3`. */
  number?: string;
  /** `muted`: muted intro (list pages). `lede`: larger ink intro (About). */
  introStyle?: 'muted' | 'lede';
  /** The title starts light grey and fills with ink from left to right on load (no word rise). */
  fill?: boolean;
  className?: string;
};

/**
 * A page's opening row on the grid (Signal's SectionHeader): the title in the wide cell, the
 * intro in the aside cell, a full-bleed dashed rule under it. The title's words rise in once, or with `fill` it fills with ink.
 */
export function PageHeader({
  title,
  intro,
  meta,
  number,
  introStyle = 'muted',
  fill = false,
  className,
}: PageHeaderProps) {
  return (
    <Section as="header" marks data-page-header="" className={className}>
      <Cells cols={number ? 'index' : 'wide'}>
        {number ? (
          // Phones: hidden, so the number never becomes a kicker stacked above the heading.
          <Cell pad="lg" className="hidden desk:block desk:pt-28 desk:pb-12">
            <p className="label">{number}</p>
          </Cell>
        ) : null}
        <Cell pad="none" className="px-6 pt-14 pb-10 desk:px-10 desk:pt-28 desk:pb-12">
          {fill ? (
            <FillTitle className="fill-title type-display-xl">
              <AccentTitle title={title} />
            </FillTitle>
          ) : (
            <h1 className="type-display-xl">
              <AccentTitle title={title} rise />
            </h1>
          )}
        </Cell>
        <Cell pad="lg" className="flex flex-col justify-end gap-4 desk:pb-12">
          <p
            className={cn(introStyle === 'muted' ? 'text-[17px] text-muted' : 'type-lede text-ink')}
          >
            {intro}
          </p>
          {meta ? <p className="label">{meta}</p> : null}
        </Cell>
      </Cells>
    </Section>
  );
}
