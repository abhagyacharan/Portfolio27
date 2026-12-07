import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { badgeVariants } from './badge';

type TagProps = {
  as?: 'span' | 'li';
  className?: string;
  children: ReactNode;
};

/** A stack tag (the Badge `tag` style, Signal's mono chip), as a span or a list item. */
export function Tag({ as: Component = 'span', className, children }: TagProps) {
  return (
    <Component className={cn(badgeVariants({ variant: 'tag' }), className)}>{children}</Component>
  );
}
