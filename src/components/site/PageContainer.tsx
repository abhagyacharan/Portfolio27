import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

type PageContainerProps = {
  /** `wide`: content spans the frame. `narrow`: a 680px reading column (plus padding). */
  width?: 'wide' | 'narrow';
  /** `page`: list pages, which open with a PageHeader. `detail`: project detail (no PageHeader,
   *  so it adds space at the top). */
  spacing?: 'page' | 'detail';
  className?: string;
  children: ReactNode;
};

/**
 * A page's content inside the frame column. The PageHeader (marked `data-page-header`) spans the
 * frame edge to edge; every other direct child gets the page's side padding, which lines it up
 * with the header's cells.
 */
export function PageContainer({
  width = 'wide',
  spacing = 'page',
  className,
  children,
}: PageContainerProps) {
  return (
    <div
      className={cn(
        'flex w-full flex-1 flex-col',
        '[&>:not([data-page-header])]:px-6 desk:[&>:not([data-page-header])]:px-10',
        width === 'narrow' && '[&>:not([data-page-header])]:max-w-[760px]',
        spacing === 'page' ? 'pb-20 desk:pb-32' : 'pt-8 pb-20 desk:pt-16 desk:pb-32',
        className,
      )}
    >
      {children}
    </div>
  );
}
