import type { CSSProperties, ReactNode } from 'react';
import { cn } from '@/lib/cn';

/** The slot a loose part belongs in. What is inside is the real part: it works once it is home. */
export function Loose({
  id,
  className,
  wide,
  children,
}: {
  id: string;
  className?: string;
  /** For a part that fills its place: while it is loose it is as wide as its Anchor instead. */
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      data-slot={id}
      data-wide={wide ? '' : undefined}
      className={cn(wide ? 'w-full' : 'w-fit', className)}
    >
      <div data-flier="">{children}</div>
    </div>
  );
}

/**
 * Where a part hangs in the hero. Place it with classes; `--r` is its tilt in degrees and `--s` its
 * size, both of which may change with the screen. The copy inside is only a picture of the part.
 */
export function Anchor({
  id,
  index,
  className,
  children,
}: {
  id: string;
  /** Order of arrival. */
  index: number;
  className: string;
  children: ReactNode;
}) {
  return (
    <div
      data-anchor={id}
      aria-hidden="true"
      inert
      className={cn('absolute w-max', className)}
      style={{ '--i': index } as CSSProperties}
    >
      <div className="anchor-copy">{children}</div>
    </div>
  );
}
