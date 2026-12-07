import { cn } from '@/lib/cn';
import { pathStart } from '@/lib/live/strava';
import { ROUTE_BOX } from '@/lib/live/types';

type RouteMapProps = {
  /** SVG path data in ROUTE_BOX, already trimmed and projected on the server. */
  path: string | null | undefined;
  /** Accessible name ("Route of a 5.2 km run"). Without one the drawing is decorative. */
  label?: string;
  /** Mark the (trimmed) start with a small dot. */
  start?: boolean;
  /** Size and colour: the line is `currentColor` (e.g. `size-32 text-ink`). */
  className?: string;
};

/**
 * One route's shape as an inline SVG (ADR 0007): no streets, no tiles, just the line. The start
 * dot uses `signal`, which is orange on paper and ink and turns on-field inside the blue field,
 * so it never shows orange on the field. Renders nothing without a path.
 */
export function RouteMap({ path, label, start = true, className }: RouteMapProps) {
  if (!path) return null;
  const dot = start ? pathStart(path) : null;
  const named = Boolean(label);
  return (
    <svg
      viewBox={`0 0 ${ROUTE_BOX.width} ${ROUTE_BOX.height}`}
      fill="none"
      role={named ? 'img' : undefined}
      aria-label={named ? label : undefined}
      aria-hidden={named ? undefined : true}
      className={cn('aspect-square shrink-0', className)}
    >
      <path
        d={path}
        stroke="currentColor"
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
      {dot ? <circle cx={dot[0]} cy={dot[1]} r={3} className="fill-signal" /> : null}
    </svg>
  );
}
