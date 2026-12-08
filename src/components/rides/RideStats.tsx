import { formatDistance, formatDuration } from '@/lib/rides/format';
import type { Pages, Ride } from '@/content';

type Labels = Pages['moves']['rides'];

/** Distance, time and average speed as three stat cells (works on paper and on the blue field). */
export function RideStats({ ride, labels }: { ride: Ride; labels: Labels }) {
  const items = [
    { label: labels.distance, value: `${formatDistance(ride.distanceKm)} ${labels.km}` },
    { label: labels.time, value: formatDuration(ride.duration, labels.hr, labels.min) },
    { label: labels.averageSpeed, value: `${ride.avgSpeedKmh} ${labels.speedUnit}` },
  ];
  return (
    <dl className="grid grid-cols-3 divide-x divide-dashed divide-line">
      {items.map((item) => (
        <div key={item.label} className="flex min-w-0 flex-col gap-2 px-4 py-6 desk:p-8">
          <dt className="label">{item.label}</dt>
          <dd className="tabular type-title">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
