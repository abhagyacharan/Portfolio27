import type { ComponentPropsWithoutRef, ElementType, ReactNode } from 'react';
import { cn } from '@/lib/cn';

type CardOwnProps<C extends ElementType> = {
  as?: C;
  /** `solid`: a hairline-bordered tile. `dashed`: a placeholder. No fills, no shadows on paper. */
  variant?: 'solid' | 'dashed';
  /** Darken the border and lift on hover (for cards that are links). */
  interactive?: boolean;
  className?: string;
  children?: ReactNode;
};

type CardProps<C extends ElementType> = CardOwnProps<C> &
  Omit<ComponentPropsWithoutRef<C>, keyof CardOwnProps<C>>;

/** A rounded tile inside a grid cell (cells themselves stay square; see Cells). */
export function Card<C extends ElementType = 'div'>({
  as,
  variant = 'solid',
  interactive = false,
  className,
  children,
  ...rest
}: CardProps<C>) {
  const Component: ElementType = as ?? 'div';
  return (
    <Component
      className={cn(
        'rounded-md border',
        variant === 'solid' ? 'border-line' : 'border-dashed border-line-strong',
        interactive && 'card-hover',
        className,
      )}
      {...rest}
    >
      {children}
    </Component>
  );
}
