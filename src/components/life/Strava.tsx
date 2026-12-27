import { ActivityList } from '@/components/live/ActivityList';
import { LatestActivity } from '@/components/live/LatestActivity';
import { MovesTotals } from '@/components/live/MovesTotals';
import { StravaCredit } from '@/components/live/StravaCredit';
import type { Pages } from '@/content';
import { isLiveHref } from '@/lib/links';
import type { MovesSummary } from '@/lib/live/types';

type StravaProps = {
  /** Totals and recent outings (public activities only); null until the sync is on. */
  summary: MovesSummary | null;
  copy: Pages['moves']['empty'];
  labels: Pages['live']['strava'];
};

/**
 * Runs, walks and rides from Strava on plain cards: the year's totals, the latest outing with its
 * route, the recent ones. Before the sync, a note. Off until `life.showStrava`.
 */
export function Strava({ summary, copy, labels }: StravaProps) {
  const follow =
    copy.cta && isLiveHref(copy.cta.href) ? (
      <a href={copy.cta.href} className="mt-5 button">
        {copy.cta.label}
      </a>
    ) : null;
  const latest = summary?.recent[0];
  if (!summary || !latest) {
    return (
      <div className="max-w-[620px] rounded-[24px] bg-surface p-8">
        <p className="type-body font-bold">{copy.status}</p>
        <h3 className="mt-1 type-title">{copy.heading}</h3>
        <p className="mt-2 type-body">{copy.body}</p>
        {follow}
      </div>
    );
  }
  return (
    <div className="grid gap-4 desk:grid-cols-2">
      <div className="rounded-[24px] bg-surface p-3 desk:col-span-2">
        <h3 className="px-4 pt-6 type-title desk:px-10">{labels.thisYear}</h3>
        <MovesTotals summary={summary} labels={labels} unit={copy.unit} period={copy.period} />
      </div>
      <div className="rounded-[24px] bg-surface p-8">
        <h3 className="mb-4 type-title">{labels.latest}</h3>
        <LatestActivity activity={latest} labels={labels} />
        {follow}
        <StravaCredit label={labels.credit} className="mt-6" />
      </div>
      {summary.recent.length > 1 ? (
        <div className="rounded-[24px] bg-surface p-8">
          <h3 className="mb-2 type-title">{labels.recent}</h3>
          <ActivityList activities={summary.recent} labels={labels} thumbnails />
        </div>
      ) : null}
    </div>
  );
}
