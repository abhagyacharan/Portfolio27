import type { ReactNode } from 'react';
import type { AccentTitle as AccentTitleValue } from '@/content';
import { cn } from '@/lib/cn';
import { AccentTitle } from './AccentTitle';

type PageHeaderProps = {
  title: AccentTitleValue;
  intro: string;
  /** Facts about the page (an updated date), shown small under the intro. */
  meta?: ReactNode;
  /** `muted`: 17px muted intro (list pages). `lede`: larger ink intro (About). */
  introStyle?: 'muted' | 'lede';
  className?: string;
};

export function PageHeader({
  title,
  intro,
  meta,
  introStyle = 'muted',
  className,
}: PageHeaderProps) {
  return (
    <header className={cn('flex max-w-[720px] flex-col gap-5', className)}>
      <h1 className="rise text-[44px] leading-[1.02] font-medium tracking-[-0.035em] desk:text-[72px]">
        <AccentTitle title={title} />
      </h1>
      <p
        className={
          introStyle === 'muted'
            ? 'max-w-[560px] text-[17px] text-muted desk:text-lg'
            : 'text-lg leading-normal tracking-[-0.01em] desk:text-[21px]'
        }
      >
        {intro}
      </p>
      {meta ? <p className="font-mono text-xs tracking-[0.04em] text-muted">{meta}</p> : null}
    </header>
  );
}
