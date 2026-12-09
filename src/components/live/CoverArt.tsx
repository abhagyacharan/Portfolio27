'use client';

import Image from 'next/image';
import { useState } from 'react';
import { cn } from '@/lib/cn';

/**
 * A square album cover served by this site (`/api/cover/...`, ADR 0020). Decorative (the title
 * and artist are beside it). If the image fails it leaves a plain tile, never a broken image.
 */
export function CoverArt({
  src,
  size,
  className,
}: {
  src: string;
  /** Rendered width in px, for the browser's choice of sizes. */
  size: number;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  return (
    <span
      aria-hidden="true"
      className={cn(
        'relative block shrink-0 overflow-hidden rounded-md border border-line bg-surface-sunk',
        className,
      )}
    >
      {failed ? null : (
        <Image
          src={src}
          alt=""
          fill
          sizes={`${size}px`}
          // Already sized by the cover route; nothing for the optimiser to do.
          unoptimized
          className="object-cover"
          onError={() => setFailed(true)}
        />
      )}
    </span>
  );
}
