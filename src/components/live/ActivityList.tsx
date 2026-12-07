import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { formatDistance, formatDuration } from '@/lib/live/format';
import { formatDayMonth, type StravaLabels } from '@/lib/live/strava';
import type { Activity } from '@/lib/live/types';
import { RouteMap } from './RouteMap';

type ActivityListProps = {
  /** Recent public activities, newest first (`summary.recent`); empty or null shows `fallback`. */
  activities: Activity[] | null | undefined;
  /** Content `live.strava` (the type names). */
  labels: Pick<StravaLabels, 'types'>;
  /** Show each route as a small decorative thumbnail. */
  thumbnails?: boolean;
  /** Shown instead when there are no activities (default: nothing). */
  fallback?: ReactNode;
  className?: string;
};

/**
 * Recent outings as Signal rows divided by dashed rules: the day (mono), distance and type, then
 * the moving time (mono). Rows carry vertical padding only; the caller pads the sides.
 */
export function ActivityList({
  activities,
  labels,
  thumbnails = false,
  fallback = null,
  className,
}: ActivityListProps) {
  if (!activities || activities.length === 0) return fallback;
  return (
    <ol className={cn('divide-y divide-dashed divide-line', className)}>
      {activities.map((activity) => (
        <li
          key={`${activity.startDate}-${activity.type}-${activity.distanceM}`}
          className={cn(
            'grid items-center gap-x-4 py-4',
            thumbnails
              ? 'grid-cols-[auto_4.5rem_minmax(0,1fr)_auto]'
              : 'grid-cols-[4.5rem_minmax(0,1fr)_auto]',
          )}
        >
          {thumbnails ? (
            activity.path ? (
              <RouteMap path={activity.path} start={false} className="size-8 text-muted" />
            ) : (
              <span aria-hidden="true" className="size-8" />
            )
          ) : null}
          <time dateTime={activity.startDate} className="label">
            {formatDayMonth(activity.startDate)}
          </time>
          <span className="tabular min-w-0 truncate type-body-s text-ink">
            {formatDistance(activity.distanceM)} {labels.types[activity.type]}
          </span>
          <span className="type-data text-muted">
            {activity.movingS > 0 ? formatDuration(activity.movingS) : ''}
          </span>
        </li>
      ))}
    </ol>
  );
}
