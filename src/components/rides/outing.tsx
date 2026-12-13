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

/**
 * The short facts line under an entry in a list, as parts to join with " · ": its kind and date,
 * then a ride's numbers or a trip's length.
 */
export function outingFacts(outing: Outing, labels: Labels): string[] {
  const head = [labels.kinds[outing.kind], outingWhen(outing)];
  if (outing.kind === 'ride') {
    return [
      ...head,
      `${formatDistance(outing.distanceKm)} ${labels.km}`,
      ...(outing.duration ? [formatDuration(outing.duration, labels.hr, labels.min)] : []),
    ];
  }
  return outing.endDate ? [...head, dayCount(outing, labels)] : head;
}
