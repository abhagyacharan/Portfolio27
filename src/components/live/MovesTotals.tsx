import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { formatKm } from '@/lib/live/strava';
import type { ActivityType, MovesSummary } from '@/lib/live/types';

/** Same order as the empty state's cells (content `moves.empty.totals`). */
const ORDER: readonly ActivityType[] = ['run', 'walk', 'ride'];

type MovesTotalsProps = {
  /** Totals from public activities only; null shows `fallback`. */
  summary: Pick<MovesSummary, 'thisYear' | 'allTime'> | null | undefined;
  /** Content `live.strava` (the type names and "All time"). */
  labels: { types: Record<ActivityType, string>; allTime: string };
  /** Content `moves.empty.unit` ("km"). */
  unit: string;
  /** Content `moves.empty.period` ("this year"). */
  period: string;
  /** Shown instead when there is no data (default: nothing). */
  fallback?: ReactNode;
  className?: string;
};

/**
 * This year's distance per type as three stat cells (run, walk, ride), with all time in a smaller
 * line. Colours come from what it sits on.
 */
export function MovesTotals({
  summary,
  labels,
  unit,
  period,
  fallback = null,
  className,
}: MovesTotalsProps) {
  if (!summary) return fallback;
  return (
    <ul className={cn('grid grid-cols-3 divide-x divide-line', className)}>
      {ORDER.map((type) => (
        <li key={type} className="flex min-w-0 flex-col gap-3 px-4 py-7 desk:p-10 desk:pb-12">
          <span className="type-title">{labels.types[type]}</span>
          <span className="flex flex-wrap items-baseline gap-x-2 tabular-nums">
            <span className="type-big">{formatKm(summary.thisYear[type].distanceM)}</span>
            <span className="type-body">{unit}</span>
          </span>
          <span className="flex flex-col gap-1 type-small">
            <span>{period}</span>
            <span className="tabular-nums">
              {labels.allTime} · {formatKm(summary.allTime[type].distanceM)} {unit}
            </span>
          </span>
        </li>
      ))}
    </ul>
  );
}
