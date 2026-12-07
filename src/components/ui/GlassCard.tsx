import type { ComponentPropsWithoutRef, ElementType, ReactNode } from 'react';
import { cn } from '@/lib/cn';

type GlassCardOwnProps<C extends ElementType> = {
  as?: C;
  /**
   * `glass`: blurred fill, for things that float over the room or the page (overlays, the room
   * card). `solid`: a faint fill with a hairline, for content cards. `dashed`: placeholders.
   */
  variant?: 'glass' | 'solid' | 'dashed';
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
  variant = 'glass',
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
        variant === 'glass' && 'glass',
        variant === 'solid' && 'border border-line bg-surface-1',
        variant === 'dashed' && 'border border-dashed border-line-dashed',
        variant !== 'dashed' && elevation === 'card' && 'shadow-card',
        variant !== 'dashed' && elevation === 'panel' && 'shadow-panel',
        interactive && 'card-hover',
        className,
      )}
      {...rest}
    >
      {children}
    </Component>
  );
}
