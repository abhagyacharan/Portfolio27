import Link from 'next/link';
import type { Outing, Pages } from '@/content';
import { cn } from '@/lib/cn';
import { formatDistance } from '@/lib/rides/format';
import { ArrowDisc } from '@/components/site/ProjectGrid';
import { HoverPreview } from '@/components/site/HoverPreview';
import { OutingRoute, dayCount, outingWhen } from './outing';

type Labels = Pages['moves']['rides'];

/** The same row columns as the project rows (2 + 7 + 3 of 12), so the two lists read alike. Phones
 *  keep the title, the place, a short facts line and the arrow. */
const ROW =
  'grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 desk:grid-cols-[minmax(0,2fr)_minmax(0,7fr)_minmax(0,3fr)] desk:gap-0';
const NUM = 'hidden self-stretch pt-[42px] label desk:block desk:px-10 desk:rule-r';
const MAIN = 'flex flex-col gap-3 py-7 pl-6 desk:self-stretch desk:px-10 desk:py-10 desk:rule-r';
const META = 'flex items-center justify-between gap-4 py-7 pr-6 desk:self-stretch desk:px-10';

function number(index: number): string {
  return String(index + 1).padStart(2, '0');
}

/** The numbers beside an entry: a ride's distance, a trip's length (or its kind). */
export function outingSize(outing: Outing, labels: Labels): string {
  if (outing.kind === 'ride') return `${formatDistance(outing.distanceKm)} ${labels.km}`;
  return outing.endDate ? dayCount(outing, labels) : labels.kinds[outing.kind];
}

function RideRow({ ride, index, labels }: { ride: Outing; index: number; labels: Labels }) {
  const when = outingWhen(ride);
  const size = outingSize(ride, labels);
  return (
    <li data-preview-row={index} className="transition-opacity duration-[350ms] ease-out-soft">
      <Link href={`/life/${ride.slug}`} className={cn(ROW, 'group reveal text-ink no-underline')}>
        <span aria-hidden="true" className={NUM}>
          {number(index)}
        </span>
        <span className={MAIN}>
          <h3 className="type-display-l transition-colors duration-300 ease-out-soft group-hover:text-signal group-focus-visible:text-signal">
            {ride.title}
          </h3>
          <span className="max-w-[560px] text-[17px] leading-[1.4] text-muted">
            <OutingRoute outing={ride} labels={labels} />
          </span>
          {/* Phones: the date and size here, as the meta column is hidden. */}
          <span className="tabular label desk:hidden">
            {when} · {size}
            {ride.placeholder ? ` · ${labels.placeholderLabel}` : null}
          </span>
        </span>
        <span className={META}>
          <span className="hidden flex-col gap-1 desk:flex">
            <time dateTime={ride.date} className="tabular label">
              {when}
            </time>
            <span className="tabular label">{size}</span>
            {ride.placeholder ? <span className="label">{labels.placeholderLabel}</span> : null}
          </span>
          <ArrowDisc />
        </span>
      </Link>
    </li>
  );
}

/**
 * Rides and trips as rows in the project rows' pattern, newest first: a large title that turns
 * signal on hover, the route or place, the date and distance, an arrow box. Hovering dims the other
 * rows and floats the entry's cover beside the pointer (HoverPreview). Each row opens its page.
 */
export function RideList({ rides, labels }: { rides: Outing[]; labels: Labels }) {
  return (
    <HoverPreview covers={rides.map((ride) => ride.cover.src)}>
      <ul className="divide-rule-y [@media(hover:hover)]:[&:hover>li:not(:hover)]:opacity-32">
        {rides.map((ride, index) => (
          <RideRow key={ride.slug} ride={ride} index={index} labels={labels} />
        ))}
      </ul>
    </HoverPreview>
  );
}
