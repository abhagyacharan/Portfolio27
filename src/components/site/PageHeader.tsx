import type { ReactNode } from 'react';
import type { AccentTitle as AccentTitleValue } from '@/content';
import { cn } from '@/lib/cn';
import { AccentTitle } from './AccentTitle';

type PageHeaderProps = {
  kicker: ReactNode;
  title: AccentTitleValue;
  intro: string;
  /** `muted`: 17px muted intro (list pages). `lede`: larger ink intro (About). */
  introStyle?: 'muted' | 'lede';
  className?: string;
};

export function PageHeader({
  kicker,
  title,
  intro,
  introStyle = 'muted',
  className,
}: PageHeaderProps) {
  return (
    <header className={cn('flex max-w-[680px] flex-col gap-4', className)}>
      <p className="label-mono">{kicker}</p>
      <h1 className="text-[40px] leading-[1.08] font-medium tracking-[-0.03em] desk:text-[60px]">
        <AccentTitle title={title} />
      </h1>
      <p
        className={
          introStyle === 'muted'
            ? 'text-[17px] text-muted'
            : 'text-lg leading-normal tracking-[-0.01em] desk:text-[21px]'
        }
      >
        {intro}
      </p>
    </header>
  );
}
