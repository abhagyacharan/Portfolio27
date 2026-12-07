import type { ElementType, ReactNode } from 'react';
import { cn } from '@/lib/cn';

type GlassCardProps = {
  as?: ElementType;
  /** Dashed, unfilled look for placeholders. */
  dashed?: boolean;
  className?: string;
  children?: ReactNode;
};

export function GlassCard({
  as: Component = 'div',
  dashed = false,
  className,
  children,
}: GlassCardProps) {
  return (
    <Component
      className={cn(
        'rounded-lg p-5',
        dashed
          ? 'border border-dashed border-dash bg-white/[0.02]'
          : 'border border-[var(--glass-border)] bg-[image:var(--glass-fill)] shadow-[var(--glass-shadow)] backdrop-blur-[20px] backdrop-saturate-[1.4]',
        className,
      )}
    >
      {children}
    </Component>
  );
}
