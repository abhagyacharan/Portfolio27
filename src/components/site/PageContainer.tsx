import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

type PageContainerProps = {
  /** `wide`: 1104px grid pages. `narrow`: 744px reading pages (680px column + padding). */
  width?: 'wide' | 'narrow';
  /** `page`: list pages. `detail`: project detail (less space above the back link). */
  spacing?: 'page' | 'detail';
  className?: string;
  children: ReactNode;
};

export function PageContainer({
  width = 'wide',
  spacing = 'page',
  className,
  children,
}: PageContainerProps) {
  return (
    <div
      className={cn(
        'mx-auto w-full px-5 desk:px-8',
        width === 'wide' ? 'max-w-[1104px]' : 'max-w-[744px]',
        spacing === 'page'
          ? 'pt-12 pb-20 desk:pt-28 desk:pb-32'
          : 'pt-6 pb-18 desk:pt-18 desk:pb-30',
        className,
      )}
    >
      {children}
    </div>
  );
}
