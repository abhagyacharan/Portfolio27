import type { ReactNode } from 'react';
import { Cell, Section } from '@/components/ui';
import { cn } from '@/lib/cn';

/** Every Work block starts on this one grid line (24px from the frame on phones, 40px on desktop). */
export const HOME_PAD = 'px-6 py-10 desk:px-10 desk:py-14';

/** The reading measure: text blocks share it, so their right edges line up. */
export const HOME_MEASURE = 'max-w-[760px]';

/** A section's name: the same size on every block of Work and Life, so each opens the same way. */
export const HOME_HEADING = 'type-headline text-balance';

type HomeSectionProps = {
  /** Id of the heading (the region is named by it). */
  id: string;
  heading: string;
  /** Keep the content to the reading measure (text); off for wide content (the stack columns). */
  measure?: boolean;
  className?: string;
  children: ReactNode;
};

/** One dashed-ruled row of the Work page: its heading, then one left-aligned cell of content. */
export function HomeSection({
  id,
  heading,
  measure = true,
  className,
  children,
}: HomeSectionProps) {
  return (
    <Section aria-labelledby={id} className="reveal">
      <Cell pad="none" className={cn(HOME_PAD, className)}>
        <h2 id={id} className={cn(HOME_HEADING, 'mb-8')}>
          {heading}
        </h2>
        <div className={cn(measure && HOME_MEASURE)}>{children}</div>
      </Cell>
    </Section>
  );
}
