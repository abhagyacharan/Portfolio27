import type { ReactNode } from 'react';
import { Cell, Cells, Section } from '@/components/ui';
import type { AccentTitle as AccentTitleValue } from '@/content';
import { cn } from '@/lib/cn';
import { AccentTitle } from './AccentTitle';
import { FillTitle } from './FillTitle';

type PageHeaderProps = {
  title: AccentTitleValue;
  /** The line beside the title. Left out, the title is the whole header, one wide block. */
  intro?: string;
  /** Facts about the page (an updated date), shown as a mono label under the intro. */
  meta?: ReactNode;
  /** A section number with a count, in its own column, only where it carries data:
   *  `(02) Projects · 3`. */
  number?: string;
  /** `muted`: muted intro (list pages). `lede`: larger ink intro (About). */
  introStyle?: 'muted' | 'lede';
  /** The title starts light grey and fills with ink from left to right on load (no word rise). */
  fill?: boolean;
  /** Thin words, heavy accent word (`title-inverted`): the Work and Life section titles. */
  inverted?: boolean;
  className?: string;
};

/** Phones: a bigger title than the shared display size, so it carries the page on its own. */
const PHONE_TITLE = 'max-desk:text-[clamp(60px,19vw,84px)] max-desk:leading-[0.88]';
/** A sentence for a title (no intro): the shared display size on phones, so it stays a few lines. */
const PHONE_SENTENCE = 'max-desk:text-[clamp(46px,12.5vw,60px)] max-desk:leading-[0.95]';

/**
 * A page's opening row on the grid (Signal's SectionHeader): the title in the wide cell, the
 * intro in the aside cell, a full-bleed dashed rule under it. With `fill` the title gets the same
 * orange and blue sweep as home's name, its accent underline filling in step. On phones the title cell holds both,
 * a large title with the intro under it, and the aside is hidden. The title's words rise in once, or with `fill` it fills with ink.
 */
export function PageHeader({
  title,
  intro,
  meta,
  number,
  introStyle = 'muted',
  fill = false,
  inverted = false,
  className,
}: PageHeaderProps) {
  return (
    <Section as="header" marks data-page-header="" className={className}>
      <Cells cols={number ? 'index' : intro ? 'wide' : '1'}>
        {number ? (
          // Phones: hidden, so the number never becomes a kicker stacked above the heading.
          <Cell pad="lg" className="hidden desk:block desk:pt-28 desk:pb-12">
            <p className="label">{number}</p>
          </Cell>
        ) : null}
        <Cell pad="none" className="px-6 pt-16 pb-9 desk:px-10 desk:pt-28 desk:pb-12">
          {fill ? (
            <FillTitle
              className={cn(
                'fill-title fill-spectrum type-display-xl',
                inverted && 'title-inverted',
                intro ? PHONE_TITLE : cn(PHONE_SENTENCE, 'max-w-[18ch] text-balance'),
              )}
            >
              <AccentTitle title={title} />
            </FillTitle>
          ) : (
            <h1 className={cn('type-display-xl', PHONE_TITLE)}>
              <AccentTitle title={title} rise />
            </h1>
          )}
          {intro ? (
            <div className="mt-8 flex flex-col gap-3 desk:hidden">
              <p className="max-w-[36ch] text-[16px] leading-relaxed text-muted">{intro}</p>
              {meta ? <p className="label">{meta}</p> : null}
            </div>
          ) : null}
        </Cell>
        {intro ? (
          <Cell pad="lg" className="hidden flex-col justify-end gap-4 desk:flex desk:pb-12">
            <p
              className={cn(
                introStyle === 'muted' ? 'text-[17px] text-muted' : 'type-lede text-ink',
              )}
            >
              {intro}
            </p>
            {meta ? <p className="label">{meta}</p> : null}
          </Cell>
        ) : null}
      </Cells>
    </Section>
  );
}
