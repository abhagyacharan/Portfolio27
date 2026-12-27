'use client';

import Image from 'next/image';
import { useState } from 'react';
import { cn } from '@/lib/cn';

/**
 * The stand-in when there is no cover, or it fails to load: a record on the tile, its label in
 * orange. Drawn in SVG with the site's tokens, so it follows light and dark mode.
 */
export function RecordFallback({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      aria-hidden="true"
      className={cn('absolute inset-0 size-full', className)}
    >
      <circle cx="50" cy="50" r="38" fill="var(--trackr-bg)" />
      {[33, 28, 23].map((r) => (
        <circle
          key={r}
          cx="50"
          cy="50"
          r={r}
          fill="none"
          stroke="var(--trackr-ink)"
          strokeOpacity="0.16"
          strokeWidth="0.6"
        />
      ))}
      <circle cx="50" cy="50" r="12" fill="var(--ledge-orange)" />
      <circle cx="50" cy="50" r="1.8" fill="var(--sunk)" />
    </svg>
  );
}

/**
 * A square album cover (the caller rounds it), usually served by this
 * site (`/api/cover/...`, ADR 0020). Decorative (the title and artist are beside it). With no
 * `src`, or when the image fails, it shows a record instead: never an empty or broken tile.
 */
export function CoverArt({
  src,
  size,
  sizes,
  optimize = false,
  plain = false,
  className,
}: {
  src?: string;
  /** Rendered width in px, for the browser's choice of sizes. */
  size?: number;
  /** A full `sizes` value instead of `size`, for tiles that change width. */
  sizes?: string;
  /** Run it through Next's optimiser (local images); cover-route images are already sized. */
  optimize?: boolean;
  /** Without a cover, leave the tile as it is instead of drawing a record on it. */
  plain?: boolean;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  return (
    <span
      aria-hidden="true"
      className={cn('relative block shrink-0 overflow-hidden bg-sunk', className)}
    >
      {src && !failed ? (
        <Image
          src={src}
          alt=""
          fill
          sizes={sizes ?? `${size ?? 96}px`}
          unoptimized={!optimize}
          className="object-cover"
          onError={() => setFailed(true)}
        />
      ) : plain ? null : (
        <RecordFallback />
      )}
    </span>
  );
}
