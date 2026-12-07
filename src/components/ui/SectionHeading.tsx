import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

type SectionHeadingProps = {
  children: ReactNode;
  /** Optional right-side slot (e.g. a "view all" link). */
  aside?: ReactNode;
  as?: 'h1' | 'h2' | 'h3';
  className?: string;
};

export function SectionHeading({
  children,
  aside,
  as: Tag = 'h2',
  className,
}: SectionHeadingProps) {
  return (
    <div className={cn('mb-3.5 flex items-baseline justify-between', className)}>
      <Tag className="font-mono text-[11px] font-medium tracking-[0.14em] text-dim uppercase">
        {children}
      </Tag>
      {aside ? <div className="text-[11px] text-teal">{aside}</div> : null}
    </div>
  );
}
