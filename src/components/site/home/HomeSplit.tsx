import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { NowPlaying } from '@/components/live/NowPlaying';
import { Cell, Cells, Section } from '@/components/ui';
import type { MusicEntry, Pages, Project, Ride } from '@/content';
import type { Track } from '@/lib/live/types';
import { formatDistance } from '@/lib/rides/format';
import {
  HomeProjects,
  ROW_ARROW,
  ROW_ITEM,
  ROW_LINK,
  ROW_LIST,
  ROW_TITLE_HOVER,
} from './HomeProjects';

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
  'group inline-flex min-h-11 w-fit items-center gap-1.5 text-[15px] text-ink no-underline decoration-signal decoration-2 underline-offset-4 hover:underline focus-visible:underline';
const heading = 'mb-5 w-fit border-b-2 border-signal pb-1.5 label text-ink';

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
          <h2 id="home-projects" className={heading}>
            {projects.heading}
          </h2>
          <HomeProjects projects={projects.items} />
          <div className="mt-3">
            <SeeAll href="/projects">{projects.seeAll}</SeeAll>
          </div>
        </Cell>

        <Cell as="section" aria-labelledby="home-clock" pad="none" className={pad}>
          <h2 id="home-clock" className={heading}>
            {clock.heading}
          </h2>

          <div className="flex flex-col gap-8">
            <div className="flex min-w-0 flex-col gap-3">
              <h3 className="label text-muted">{clock.ridesHeading}</h3>
              <ul className={ROW_LIST}>
                {clock.latestRides.map((ride) => (
                  <li key={ride.slug} className={ROW_ITEM}>
                    <Link href={`/moves/${ride.slug}`} className={ROW_LINK}>
                      <span className="flex min-w-0 flex-col gap-1">
                        <span className={`type-title text-balance ${ROW_TITLE_HOVER}`}>
                          {ride.title}
                        </span>
                        <span className="type-body-s text-muted">
                          {ride.from} → {ride.to}
                        </span>
                        <span className="label">
                          {formatDistance(ride.distanceKm)} {rides.km}
                          {ride.placeholder ? ` · ${rides.placeholderLabel}` : ''}
                        </span>
                      </span>
                      <span aria-hidden="true" className={ROW_ARROW}>
                        <ArrowRight strokeWidth={1.75} className="size-4" />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              <SeeAll href="/moves">{clock.seeAllMoves}</SeeAll>
            </div>

            <div className="flex min-w-0 flex-col gap-3">
              <h3 className="label text-muted">{clock.albumsHeading}</h3>
              {clock.track?.nowPlaying ? <NowPlaying track={clock.track} labels={music} /> : null}
              <ul className={ROW_LIST}>
                {clock.albums.map((album, index) => (
                  <li key={`${album.title}-${index}`} className={ROW_ITEM}>
                    <Link href="/music" className={ROW_LINK}>
                      <span className="flex min-w-0 items-center gap-3">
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
                          <b
                            className={`block truncate text-base leading-snug font-semibold ${ROW_TITLE_HOVER}`}
                          >
                            {album.title}
                          </b>
                          <span className="block truncate type-body-s text-muted">
                            {album.artist}
                          </span>
                        </span>
                      </span>
                      <span aria-hidden="true" className={ROW_ARROW}>
                        <ArrowRight strokeWidth={1.75} className="size-4" />
                      </span>
                    </Link>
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
