import { formatDistance, formatDuration } from '@/lib/rides/format';
import type { Outing, Pages } from '@/content';
import { dayCount, outingWhen } from './outing';

type Labels = Pages['moves']['rides'];

/** The numbers for an entry, as label / value pairs: a ride's, or a trip's dates and facts. */
export function statItems(outing: Outing, labels: Labels): { label: string; value: string }[] {
  if (outing.kind === 'ride') {
    return [
      { label: labels.distance, value: `${formatDistance(outing.distanceKm)} ${labels.km}` },
      { label: labels.time, value: formatDuration(outing.duration, labels.hr, labels.min) },
      { label: labels.averageSpeed, value: `${outing.avgSpeedKmh} ${labels.speedUnit}` },
    ];
  }
  // The header already shows a trip's place and dates: the stats are its length and own facts,
  // or its dates when it has neither.
  const items = outing.endDate ? [{ label: labels.days, value: dayCount(outing, labels) }] : [];
  const all = [...items, ...outing.facts].slice(0, 3);
  return all.length > 0 ? all : [{ label: labels.when, value: outingWhen(outing) }];
}

/**
 * An entry's numbers as stat cells on the blue field: distance, time and average speed for a
 * ride; dates, length and its own facts for a trip (one to three cells).
 */
export function RideStats({ ride, labels }: { ride: Outing; labels: Labels }) {
  const items = statItems(ride, labels);
  return (
    <dl
      className="divide-rule-x grid"
      style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}
    >
      {items.map((item) => (
        <div key={item.label} className="flex min-w-0 flex-col gap-2 px-4 py-6 desk:p-8">
          <dt className="label">{item.label}</dt>
          <dd className="tabular type-title">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
