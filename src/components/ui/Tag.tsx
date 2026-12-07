import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

type TagProps = {
  as?: 'span' | 'li';
  className?: string;
  children: ReactNode;
};

export function Tag({ as: Component = 'span', className, children }: TagProps) {
  return (
    <Component
      className={cn(
        'rounded-[6px] bg-teal-tint px-2 py-[3px] text-xs leading-normal text-teal-soft',
        className,
      )}
    >
      {children}
    </Component>
  );
}
