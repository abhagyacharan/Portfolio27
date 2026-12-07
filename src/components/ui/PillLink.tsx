import Link from 'next/link';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/cn';

type PillLinkProps = ComponentProps<typeof Link> & {
  variant?: 'solid' | 'outline';
};

export function PillLink({ variant = 'outline', className, ...props }: PillLinkProps) {
  return (
    <Link
      className={cn(
        'inline-flex items-center rounded-pill px-3 py-[7px] text-[13px] no-underline transition-colors duration-200',
        variant === 'solid'
          ? 'border border-teal bg-teal text-bg hover:border-teal-soft hover:bg-teal-soft'
          : 'border border-line text-muted hover:border-teal hover:text-ink',
        className,
      )}
      {...props}
    />
  );
}
