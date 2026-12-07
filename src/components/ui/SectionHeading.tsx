import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

type SectionHeadingProps = {
  children: ReactNode;
  /** Optional right-side slot (e.g. a "view all" link). */
  aside?: ReactNode;
  as?: 'h1' | 'h2' | 'h3';
  /** Id for the heading, so a section can point at it with aria-labelledby. */
  id?: string;
  className?: string;
};

export function SectionHeading({
  children,
  aside,
  as: Tag = 'h2',
  id,
  className,
}: SectionHeadingProps) {
  return (
    <div className={cn('mb-3.5 flex items-baseline justify-between gap-4', className)}>
      <Tag id={id} className="label-mono font-medium">
        {children}
      </Tag>
      {aside ? <div className="text-[11px] tracking-[0.06em] text-teal">{aside}</div> : null}
    </div>
  );
}
