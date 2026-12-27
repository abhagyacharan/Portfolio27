import type { Outing, Pages } from '@/content';
import {
  countDays,
  formatDateRange,
  formatDistance,
  formatDuration,
  formatRideDate,
} from '@/lib/rides/format';

type Labels = Pages['moves']['rides'];

/** Where an entry went: a ride's route ("Hyderabad → Srisailam"), a trip's place. */
export function OutingRoute({ outing, labels }: { outing: Outing; labels: Labels }) {
  if (outing.kind !== 'ride') return <>{outing.where}</>;
  return (
    <>
      {outing.from} <span aria-hidden="true">→</span>
      <span className="sr-only">{labels.to}</span> {outing.to}
    </>
  );
}

/** An entry's dates: a ride's day, a trip's span. */
export function outingWhen(outing: Outing): string {
  return outing.kind === 'ride'
    ? formatRideDate(outing.date)
    : formatDateRange(outing.date, outing.endDate);
}

/** "3 days", "1 day". */
export function dayCount(outing: Outing, labels: Labels): string {
  const days = outing.kind === 'ride' ? 1 : countDays(outing.date, outing.endDate);
  return `${days} ${days === 1 ? labels.dayUnit : labels.daysUnit}`;
}

/** How long a ride took ("2 h 50 min"), when it was timed. */
export function outingTime(outing: Outing, labels: Labels): string | null {
  if (outing.kind !== 'ride' || !outing.duration) return null;
  return formatDuration(outing.duration, labels.hr, labels.min);
}

/** The number beside an entry: a ride's distance, a trip's length (or its kind). */
export function outingSize(outing: Outing, labels: Labels): string {
  if (outing.kind === 'ride') return `${formatDistance(outing.distanceKm)} ${labels.km}`;
  return outing.endDate ? dayCount(outing, labels) : labels.kinds[outing.kind];
}
