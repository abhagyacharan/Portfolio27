'use client';

import { useState } from 'react';
import { FlyArrow } from '@/components/LiveLink';
import { CoverArt } from '@/components/live/CoverArt';
import { useLiveTrack } from '@/components/live/use-live-track';
import type { MusicEntry, Pages } from '@/content';
import { cn } from '@/lib/cn';
import { timeAgo, type Track } from '@/lib/live';
import { isCoverRoute } from '@/lib/live/cover';
import { fillTemplate } from '@/lib/template';
import { splitTitle, titleSize } from '@/lib/song';

/** The longer the title, the smaller it is set. */
const TITLE = {
  short: 'text-[40px] desk:text-[clamp(36px,min(4.4vw,8svh),76px)]',
  long: 'text-[34px] desk:text-[clamp(30px,min(3.3vw,6svh),56px)]',
  longest: 'text-[26px] desk:text-[clamp(24px,min(2.3vw,4.2svh),38px)]',
};

type Sleeve = { title: string; artist: string; cover?: string; href?: string };

const optimised = (cover?: string) => Boolean(cover && !isCoverRoute(cover));

/**
 * The music, on a turntable. What is playing now (or played last; ListenBrainz, kept live in the
 * browser) is on it to start with and turns when it really is playing. Behind it in the crate are the
 * albums on repeat: pull one out and it goes on instead. Press the record to start or stop it.
 */
export function Turntable({
  initial,
  albums,
  labels,
  copy,
}: {
  /** The track the page rendered with. */
  initial: Track | null;
  albums: MusicEntry[];
  labels: Pages['live']['music'];
  copy: Pages['music'];
}) {
  const track = useLiveTrack(initial);
  const [picked, setPicked] = useState(0);
  /** Records put on by hand so far, so the arm and the record move again for each. */
  const [changes, setChanges] = useState(0);
  /** What the visitor did with it; until then it follows the music. */
  const [turning, setTurning] = useState<boolean | null>(null);

  const sleeves: Sleeve[] = [
    ...(track
      ? [{ title: track.title, artist: track.artist, cover: track.cover, href: track.url }]
      : []),
    ...albums.map(({ title, artist, cover, link }) => ({ title, artist, cover, href: link })),
  ];
  const at = Math.min(picked, sleeves.length - 1);
  const on = sleeves[at];
  if (!on) return null;
  const { name, aside } = splitTitle(on.title);
  const live = track && at === 0 ? track : null;
  const spinning = turning ?? Boolean(live?.nowPlaying);
  const playedAt = live && !live.nowPlaying && live.playedAt ? live.playedAt : null;

  return (
    <div className="deck rounded-(--block) bg-signal text-on-signal [--focus:var(--on-signal)] desk:flex">
      <div className="deck-record">
        <button
          type="button"
          aria-label={spinning ? copy.stop : copy.start}
          onClick={() => setTurning(!spinning)}
          className="absolute inset-0 cursor-pointer rounded-full bg-on-signal/15 outline-offset-8"
        >
          <span key={changes} className={cn('absolute inset-[2.5%]', changes > 0 && 'record-on')}>
            <span className={cn('vinyl spinning absolute inset-0', !spinning && 'at-rest')}>
              {/* Keyed by the image, so a failed cover does not hide the next one's. */}
              <CoverArt
                key={on.cover ?? 'none'}
                src={on.cover}
                optimize={optimised(on.cover)}
                sizes="(min-width: 900px) 400px, 45vw"
                plain
                className="absolute inset-[29%] rounded-full bg-field"
              />
              <span className="absolute inset-[49%] rounded-full bg-signal" />
            </span>
            <span className="vinyl-shine absolute inset-0" />
          </span>
        </button>
        <svg
          viewBox="0 0 1000 1000"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 size-full overflow-visible"
        >
          <circle cx="1040" cy="110" r="66" fill="var(--on-signal)" />
          <g className={cn('arm', spinning && 'arm-down')}>
            <g key={changes} className={changes > 0 ? 'arm-lift' : undefined}>
              <path
                d="M1040 20V640"
                stroke="var(--arm)"
                strokeWidth="13"
                strokeLinecap="round"
                fill="none"
              />
              <rect x="1014" y="-10" width="52" height="66" rx="10" fill="var(--arm)" />
              <path d="M1030 628h20l12 92a8 8 0 0 1-8 9h-30a8 8 0 0 1-8-9Z" fill="var(--arm)" />
              <path d="M1062 660h26" stroke="var(--arm)" strokeWidth="8" strokeLinecap="round" />
              <circle cx="1040" cy="110" r="34" fill="var(--arm)" />
              <circle cx="1040" cy="110" r="11" fill="var(--on-signal)" />
            </g>
          </g>
        </svg>
      </div>

      <div className="relative flex min-w-0 flex-col gap-10 p-5 pt-12 desk:ml-[50%] desk:w-1/2 desk:justify-between desk:py-[min(3vw,5svh)] desk:pr-(--block-pad) desk:pl-[clamp(56px,7vw,110px)]">
        <div aria-live="polite">
          <div key={`${on.title}-${on.artist}`} className="turn">
            <p className="type-lede font-semibold">
              {!live ? (
                copy.picked
              ) : live.nowPlaying ? (
                labels.nowPlaying
              ) : playedAt ? (
                <time
                  dateTime={playedAt}
                  // "3h ago" may tick over between the server render and hydration.
                  suppressHydrationWarning
                >
                  {fillTemplate(labels.lastPlayed, { time: timeAgo(playedAt) })}
                </time>
              ) : null}
            </p>
            {/* However long it is, all of it is there: a long one is set smaller, and what is in
                brackets ("From …", "feat. …") goes on a line of its own. */}
            <p className="mt-3 leading-[0.96] font-[650] tracking-[-0.05em] text-balance wrap-anywhere desk:mt-2">
              <span className={cn('block', TITLE[titleSize(name)])}>{name}</span>
              {aside ? (
                <span className="mt-2 block text-[clamp(21px,1.9vw,30px)] leading-[1.1] tracking-[-0.03em]">
                  {aside}
                </span>
              ) : null}
            </p>
            <p className="mt-2 type-lede font-medium wrap-anywhere">{on.artist}</p>
            {on.href ? (
              <a
                href={on.href}
                target="_blank"
                rel="noreferrer"
                className="mt-6 button bg-on-signal text-ledge-card hover:bg-on-signal/80"
              >
                {labels.listen}
                <FlyArrow />
              </a>
            ) : null}
          </div>
        </div>

        {albums.length > 0 ? (
          <div>
            <h3 id="crate-heading" className="text-[17px] font-semibold tracking-[-0.015em]">
              {copy.gridHeading}
            </h3>
            <ul
              aria-labelledby="crate-heading"
              className="crate -mx-5 flex [scrollbar-width:none] gap-3 overflow-x-auto px-5 pt-4 pb-2 desk:mx-0 desk:gap-0 desk:overflow-visible desk:px-0 desk:pt-5 desk:pb-0 [&::-webkit-scrollbar]:hidden"
            >
              {sleeves.map((sleeve, index) => (
                <li key={`${sleeve.title}-${index}`}>
                  <button
                    type="button"
                    aria-label={`${sleeve.title}, ${sleeve.artist}`}
                    aria-pressed={index === at}
                    onClick={() => {
                      setPicked(index);
                      setChanges((value) => value + 1);
                      setTurning(true);
                    }}
                    className={cn(
                      'relative block cursor-pointer rounded-[8px] shadow-[-6px_0_14px_-6px_rgb(18_18_17/0.5)] transition-[translate,rotate] duration-500 ease-spring hover:-translate-y-4 hover:-rotate-2 focus-visible:-translate-y-4 desk:rounded-[10px]',
                      index === at && '-translate-y-3 desk:-translate-y-5',
                    )}
                  >
                    <CoverArt
                      key={sleeve.cover ?? 'none'}
                      src={sleeve.cover}
                      optimize={optimised(sleeve.cover)}
                      sizes="128px"
                      className="size-[104px] rounded-[inherit] desk:size-[clamp(68px,min(7.4vw,12.5svh),116px)]"
                    />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </div>
  );
}
