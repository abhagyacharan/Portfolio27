import type { ComponentPropsWithoutRef, ElementType, ReactNode } from 'react';
import { cn } from '@/lib/cn';

type GlassCardOwnProps<C extends ElementType> = {
  as?: C;
  /** Dashed, unfilled look for placeholders. */
  dashed?: boolean;
  /** Shadow depth: `card` for grid cards, `panel` for large panels. */
  elevation?: 'card' | 'panel' | 'none';
  /** Brighten the border and lift on hover (for cards that are links). */
  interactive?: boolean;
  className?: string;
  children?: ReactNode;
};

type GlassCardProps<C extends ElementType> = GlassCardOwnProps<C> &
  Omit<ComponentPropsWithoutRef<C>, keyof GlassCardOwnProps<C>>;

export function GlassCard<C extends ElementType = 'div'>({
  as,
  dashed = false,
  elevation = 'card',
  interactive = false,
  className,
  children,
  ...rest
}: GlassCardProps<C>) {
  const Component: ElementType = as ?? 'div';
  return (
    <Component
      className={cn(
        'rounded-md',
        dashed ? 'border border-dashed border-line-dashed' : 'glass',
        !dashed && elevation === 'card' && 'shadow-card',
        !dashed && elevation === 'panel' && 'shadow-panel',
        interactive && 'card-hover',
        className,
      )}
      {...rest}
    >
      {children}
    </Component>
  );
}
