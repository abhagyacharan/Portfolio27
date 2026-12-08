import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { NowPlaying } from '@/components/live/NowPlaying';
import type { Pages, Ride } from '@/content';
import { formatDistance } from '@/lib/rides/format';
import type { Track } from '@/lib/live/types';

type OffTheClockProps = {
  /** The newest ride, or null when there are none. */
  ride: Ride | null;
  track: Track | null;
  copy: {
    rides: Pages['moves']['rides'];
    music: Pages['live']['music'];
    seeAllMoves: string;
    seeAllMusic: string;
  };
};

const seeAll =
  'group inline-flex min-h-11 w-fit items-center gap-1.5 text-[15px] text-ink no-underline underline-offset-4 hover:underline';

function SeeAll({ href, children }: { href: string; children: string }) {
  return (
    <Link href={href} className={seeAll}>
      {children}
      <ArrowRight
        aria-hidden="true"
        className="size-4 transition-transform duration-[350ms] ease-out-soft group-hover:translate-x-[3px]"
      />
    </Link>
  );
}

/** Off the clock: the latest ride and the record on repeat (or what is playing). */
export function OffTheClock({ ride, track, copy }: OffTheClockProps) {
  return (
    <div className="grid grid-cols-1 gap-x-10 gap-y-8 desk:grid-cols-2">
      {ride ? (
        <div className="flex min-w-0 flex-col gap-1.5">
          <p className="label">{copy.rides.heading}</p>
          <Link
            href={`/moves/${ride.slug}`}
            className="type-title text-balance text-ink no-underline underline-offset-4 hover:underline"
          >
            {ride.title}
          </Link>
          <p className="type-body-s text-muted">
            {ride.from} → {ride.to}
          </p>
          <p className="label">
            {formatDistance(ride.distanceKm)} {copy.rides.km}
          </p>
          {ride.placeholder ? (
            <p className="label text-muted">{copy.rides.placeholderLabel}</p>
          ) : null}
          <SeeAll href="/moves">{copy.seeAllMoves}</SeeAll>
        </div>
      ) : null}
      {track ? (
        <div className="flex min-w-0 flex-col gap-1.5">
          <NowPlaying track={track} labels={copy.music} />
          <SeeAll href="/music">{copy.seeAllMusic}</SeeAll>
        </div>
      ) : null}
    </div>
  );
}
