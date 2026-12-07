import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export function Tag({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <span
      className={cn(
        'rounded-[6px] bg-teal-tint px-2 py-0.5 text-[11.5px] text-teal-soft',
        className,
      )}
    >
      {children}
    </span>
  );
}
