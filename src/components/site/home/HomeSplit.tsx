import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { NowPlaying } from '@/components/live/NowPlaying';
import { Cell, Cells, Section } from '@/components/ui';
import type { MusicEntry, Pages, Project, Ride } from '@/content';
import type { Track } from '@/lib/live/types';
import { formatDistance } from '@/lib/rides/format';
import { HomeProjects } from './HomeProjects';

type HomeSplitProps = {
  projects: { heading: string; seeAll: string; items: Project[] };
  clock: {
    heading: string;
    ridesHeading: string;
    albumsHeading: string;
    seeAllMoves: string;
    seeAllMusic: string;
    rides: Pages['moves']['rides'];
    music: Pages['live']['music'];
    latestRides: Ride[];
    albums: MusicEntry[];
    track: Track | null;
  };
};

const seeAllClass =
  'group inline-flex min-h-11 w-fit items-center gap-1.5 text-[15px] text-ink no-underline underline-offset-4 hover:underline';

function SeeAll({ href, children }: { href: string; children: string }) {
  return (
    <Link href={href} className={seeAllClass}>
      {children}
      <ArrowRight
        aria-hidden="true"
        className="size-4 transition-transform duration-[350ms] ease-out-soft group-hover:translate-x-[3px]"
      />
    </Link>
  );
}

/**
 * One block, half and half: selected projects on the left (a signal underline under the heading,
 * titles turn orange on hover), off the clock on the right (the latest rides and a few albums).
 * Each half is its own labelled region.
 */
export function HomeSplit({ projects, clock }: HomeSplitProps) {
  const pad = 'px-6 py-10 desk:px-10 desk:py-14';
  const { rides, music } = clock;
  return (
    <Section className="reveal">
      <Cells cols="2">
        <Cell as="section" aria-labelledby="home-projects" pad="none" className={pad}>
          <h2
            id="home-projects"
            className="mb-5 w-fit border-b-2 border-signal pb-1.5 label text-ink"
          >
            {projects.heading}
          </h2>
          <HomeProjects projects={projects.items} />
          <div className="mt-3">
            <SeeAll href="/projects">{projects.seeAll}</SeeAll>
          </div>
        </Cell>

        <Cell as="section" aria-labelledby="home-clock" pad="none" className={pad}>
          <h2 id="home-clock" className="mb-5 w-fit pb-1.5 label text-ink">
            {clock.heading}
          </h2>

          <div className="flex flex-col gap-8">
            <div className="flex min-w-0 flex-col gap-3">
              <h3 className="label text-muted">{clock.ridesHeading}</h3>
              <ul className="flex flex-col gap-4">
                {clock.latestRides.map((ride) => (
                  <li key={ride.slug} className="flex min-w-0 flex-col gap-1">
                    <Link
                      href={`/moves/${ride.slug}`}
                      className="w-fit type-title text-balance text-ink no-underline underline-offset-4 hover:underline"
                    >
                      {ride.title}
                    </Link>
                    <p className="type-body-s text-muted">
                      {ride.from} → {ride.to}
                    </p>
                    <p className="label">
                      {formatDistance(ride.distanceKm)} {rides.km}
                      {ride.placeholder ? ` · ${rides.placeholderLabel}` : ''}
                    </p>
                  </li>
                ))}
              </ul>
              <SeeAll href="/moves">{clock.seeAllMoves}</SeeAll>
            </div>

            <div className="flex min-w-0 flex-col gap-3">
              <h3 className="label text-muted">{clock.albumsHeading}</h3>
              {clock.track?.nowPlaying ? <NowPlaying track={clock.track} labels={music} /> : null}
              <ul className="flex flex-col gap-3">
                {clock.albums.map((album, index) => (
                  <li key={`${album.title}-${index}`} className="flex min-w-0 items-center gap-3">
                    <span
                      aria-hidden="true"
                      className="relative size-12 flex-none overflow-hidden rounded-md border border-line bg-surface-alt"
                    >
                      {album.cover ? (
                        <Image
                          src={album.cover}
                          alt=""
                          fill
                          sizes="48px"
                          className="object-cover"
                        />
                      ) : null}
                    </span>
                    <span className="min-w-0">
                      <b className="block truncate text-base leading-snug font-semibold">
                        {album.title}
                      </b>
                      <span className="block truncate type-body-s text-muted">{album.artist}</span>
                    </span>
                  </li>
                ))}
              </ul>
              <SeeAll href="/music">{clock.seeAllMusic}</SeeAll>
            </div>
          </div>
        </Cell>
      </Cells>
    </Section>
  );
}
