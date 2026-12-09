import Image from 'next/image';
import Link from 'next/link';
import type { Outing, Pages } from '@/content';
import { OutingRoute, outingFacts } from './outing';

type Labels = Pages['moves']['rides'];

/** Rides, trips and outings as rows, newest first; each row links to its page. */
export function RideList({ rides, labels }: { rides: Outing[]; labels: Labels }) {
  return (
    <ul className="divide-rule-y flex flex-col">
      {rides.map((ride) => (
        <li key={ride.slug}>
          <Link
            href={`/moves/${ride.slug}`}
            className="group grid grid-cols-1 gap-5 px-6 py-8 text-ink no-underline desk:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] desk:items-center desk:gap-10 desk:px-10"
          >
            <Image
              src={ride.cover.src}
              alt=""
              width={800}
              height={500}
              sizes="(min-width: 1024px) 40vw, 100vw"
              className="aspect-[16/10] w-full object-cover"
            />
            <span className="flex min-w-0 flex-col gap-3">
              <span className="type-title transition-colors duration-200 group-hover:text-signal group-focus-visible:text-signal">
                {ride.title}
              </span>
              <span className="type-body text-muted">
                <OutingRoute outing={ride} labels={labels} />
              </span>
              <span className="tabular type-body-s text-muted">
                {outingFacts(ride, labels).join(' · ')}
              </span>
              {ride.placeholder ? (
                <span className="label text-muted">{labels.placeholderLabel}</span>
              ) : null}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
