import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import {
  activityLineParts,
  activityRouteLabel,
  activityStats,
  type StravaLabels,
} from '@/lib/live/strava';
import type { Activity } from '@/lib/live/types';
import { RouteMap } from './RouteMap';

type LatestActivityProps = {
  /** The newest public activity (`summary.recent[0]`); null shows `fallback`. */
  activity: Activity | null | undefined;
  /** Content `live.strava`. */
  labels: StravaLabels;
  /** Shown instead when there is no activity (default: nothing). */
  fallback?: ReactNode;
  /** "Now" for the relative time (tests; defaults to the render time). */
  now?: Date | number;
  className?: string;
};

/**
 * The latest outing: "5.2 km run · yesterday", its pace (or speed for rides) and moving time, and
 * the trimmed route beside it when there is one. The caller supplies the section's heading.
 */
export function LatestActivity({
  activity,
  labels,
  fallback = null,
  now,
  className,
}: LatestActivityProps) {
  if (!activity) return fallback;
  const stats = activityStats(activity);
  const line = activityLineParts(activity, labels, now);
  return (
    <div className={cn('flex items-center gap-6', className)}>
      <RouteMap
        path={activity.path}
        label={activityRouteLabel(activity, labels)}
        className="size-24 text-ink desk:size-32"
      />
      <div className="flex min-w-0 flex-col gap-2">
        <p className="type-title text-ink">
          {line.before}
          <time dateTime={activity.startDate}>{line.time}</time>
          {line.after}
        </p>
        {stats.length > 0 ? <p className="type-data text-muted">{stats.join(' · ')}</p> : null}
      </div>
    </div>
  );
}
