import type { ReactNode } from 'react';
import { Cell, Section } from '@/components/ui';
import { cn } from '@/lib/cn';

/** Every home block starts on this one grid line (24px from the frame on phones, 40px on desktop). */
export const HOME_PAD = 'px-6 py-10 desk:px-10 desk:py-14';

/** The reading measure: all home text and rows share it, so the left and right edges line up. */
export const HOME_MEASURE = 'max-w-[760px]';

type HomeSectionProps = {
  /** Id of the heading inside, so the region has a name. */
  labelledBy: string;
  className?: string;
  children: ReactNode;
};

/** One dashed-ruled row of the home page: a single left-aligned cell at the reading measure. */
export function HomeSection({ labelledBy, className, children }: HomeSectionProps) {
  return (
    <Section aria-labelledby={labelledBy} className="reveal">
      <Cell pad="none" className={cn(HOME_PAD, className)}>
        <div className={HOME_MEASURE}>{children}</div>
      </Cell>
    </Section>
  );
}
