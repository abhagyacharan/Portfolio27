import Image from 'next/image';
import { Accented } from '@/components/Accented';
import { Ruled, RuledRow } from '@/components/Ruled';
import { Anchor } from '@/components/parts/Loose';
import { LooseParts } from '@/components/parts/LooseParts';
import type { MusicEntry, Outing, Pages } from '@/content';
import type { MovesSummary, Track } from '@/lib/live/types';
import { pickPhotos } from '@/lib/rides/photos';
import { Strava } from './Strava';
import { Trips } from './Trips';
import { Turntable } from './Turntable';

type LifePageProps = {
  pages: Pages;
  outings: Outing[];
  track: Track | null;
  albums: MusicEntry[];
  moves: MovesSummary | null;
};

/**
 * Where the first photo of each trip hangs around the title. The one beside it is never
 * wider than the longest line of the title (5.3 em) leaves room for, so it does not lie over a word.
 */
const HUNG = [
  'top-[3%] right-[2%] desk:w-[min(38%,74svh,calc((100vw-2*var(--wrap)-5.3*min(9.4vw,17svh,148px))*0.9-30px))] [--r:6] max-desk:top-[41%] max-desk:right-auto max-desk:left-[2%] max-desk:w-[66vw] max-desk:[--r:-6]',
  'bottom-[3%] left-[31%] desk:w-[min(26%,50svh)] [--r:-5] max-desk:bottom-auto max-desk:top-[58%] max-desk:left-auto max-desk:right-[-2%] max-desk:w-[60vw] max-desk:[--r:6]',
  'bottom-[4%] right-[0%] desk:w-[min(28%,55svh)] [--r:4] max-desk:bottom-[1%] max-desk:right-auto max-desk:left-[8%] max-desk:w-[52vw] max-desk:[--r:-3]',
  'bottom-[5%] left-[5%] desk:w-[min(15%,27svh)] [--r:-8] max-desk:hidden',
];

function Lead({ id, heading, line }: { id: string; heading: string; line: string }) {
  return (
    <div className="flex flex-col gap-x-12 gap-y-6 wrap desk:flex-row desk:items-end desk:justify-between">
      <h2 id={id} className="type-huge">
        {heading}
      </h2>
      <p className="max-w-[22em] type-lede text-ink-soft desk:pb-2 desk:text-right">{line}</p>
    </div>
  );
}

/** Life: the rides and trips, the music, and what else there is, with their photos lying about. */
export function LifePage({ pages, outings, track, albums, moves }: LifePageProps) {
  const page = pages.life;
  return (
    <>
      <header className="relative min-h-[max(100svh,580px)] wrap pt-[calc(var(--header)+28px)] desk:pt-[calc(var(--header)+4svh)]">
        <h1 className="life-title relative max-w-[6.2em] font-[650]">
          <Accented title={page.title} />
        </h1>
        <div className="absolute inset-x-(--wrap) top-(--header) bottom-0">
          {outings.slice(0, HUNG.length).map((outing, index) => {
            const [photo] = pickPhotos(outing.photos, outing.cover.src, 1);
            return photo ? (
              <Anchor
                key={outing.slug}
                id={`trip-${outing.slug}`}
                index={index}
                className={HUNG[index]!}
              >
                <Image
                  src={photo.src}
                  alt=""
                  width={photo.width}
                  height={photo.height}
                  priority={index < 3}
                  sizes="(min-width: 900px) 40vw, 60vw"
                  className="block h-auto w-full rounded-[clamp(12px,1.2vw,18px)]"
                />
              </Anchor>
            ) : null;
          })}
        </div>
      </header>

      <section id="rides" aria-labelledby="rides-heading" className="pt-28 desk:pt-36">
        <Lead id="rides-heading" heading={page.sections.rides} line={page.ridesLead} />
        <div className="mt-16 wrap desk:mt-24">
          {outings.length > 0 ? (
            <Trips outings={outings} labels={pages.moves.rides} />
          ) : (
            <p className="type-lede">{pages.moves.rides.empty}</p>
          )}
        </div>
      </section>

      <section id="music" aria-labelledby="music-heading" className="pt-32 desk:pt-44">
        <Lead id="music-heading" heading={page.sections.music} line={page.musicLead} />
        <div className="mt-10 wrap desk:mt-7">
          <Turntable initial={track} albums={albums} labels={pages.live.music} copy={pages.music} />
        </div>
      </section>

      {/* Off until `life.showStrava` is true in content/pages.json. */}
      {page.showStrava ? (
        <section id="strava" aria-labelledby="strava-heading" className="pt-32 desk:pt-44">
          <Lead id="strava-heading" heading={page.sections.strava} line={page.stravaLead} />
          <div className="mt-12 wrap desk:mt-20">
            <Strava summary={moves} copy={pages.moves.empty} labels={pages.live.strava} />
          </div>
        </section>
      ) : null}

      <section
        id="off-the-clock"
        aria-labelledby="clock-heading"
        className="wrap pt-32 pb-36 desk:pt-44 desk:pb-44"
      >
        <h2 id="clock-heading" className="type-huge">
          {page.sections.clock}
        </h2>
        <Ruled>
          {page.hobbies.map(({ name, line }) => (
            <RuledRow key={name} label={name}>
              {line}
            </RuledRow>
          ))}
        </Ruled>
      </section>
      <LooseParts />
    </>
  );
}
