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
 * Where the first photo of each trip hangs. On a wide screen the largest one is beside the title and just
 * touches the end of its longest line, and the others stand in a row under it, in the middle, the corners
 * of each over the next (`--p` is their unit: they are 137 of it wide together).
 */
const HUNG = [
  'desk:top-[2%] desk:left-[calc(var(--title)*5.2)] desk:w-[min((100%-var(--title)*5.05+var(--wrap)*0.4)*0.9,88svh)] [--r:4] max-desk:top-[33%] max-desk:left-[-2%] max-desk:w-[80vw] max-desk:[--r:-5] sm:max-desk:top-[41%] sm:max-desk:w-[64vw]',
  'desk:bottom-[-2%] desk:left-[calc(50%-var(--p)*43.5)] desk:w-[calc(var(--p)*58)] [--r:-4] max-desk:top-[54%] max-desk:right-[-3%] max-desk:w-[72vw] max-desk:[--r:6] sm:max-desk:w-[56vw]',
  'desk:bottom-[0%] desk:left-[calc(50%+var(--p)*9.5)] desk:w-[calc(var(--p)*59)] [--r:5] max-desk:bottom-[-1%] max-desk:left-[3%] max-desk:w-[64vw] max-desk:[--r:-4] sm:max-desk:w-[50vw]',
  'desk:bottom-[0%] desk:left-[calc(50%-var(--p)*68.5)] desk:w-[calc(var(--p)*30)] [--r:-7] max-desk:hidden',
];

/** The heading of a section and a line about it. */
function Lead({ id, heading, line }: { id: string; heading: string; line: string }) {
  return (
    <div className="flex flex-col gap-x-12 gap-y-6 wrap desk:flex-row desk:items-end desk:justify-between">
      <h2 id={id} className="rise type-huge">
        {heading}
      </h2>
      <p className="rise max-w-[22em] type-lede text-ink-soft desk:pb-2 desk:text-right">{line}</p>
    </div>
  );
}

/** Life: the rides and trips, the music, and what else there is, with their photos lying about. */
export function LifePage({ pages, outings, track, albums, moves }: LifePageProps) {
  const page = pages.life;
  return (
    <>
      <header className="life-hero relative min-h-[max(100svh,580px)] wrap pt-[calc(var(--header)+28px)] desk:pt-[calc(var(--header)+2.5svh)]">
        <h1 className="life-title relative max-w-[6.2em] font-[650]">
          <Accented title={page.title} />
        </h1>
        <div className="absolute inset-x-(--wrap) top-(--header) bottom-0 [--p:min(1svh,0.71%)]">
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
                  sizes="(min-width: 900px) 50vw, 80vw"
                  className="block h-auto w-full rounded-[clamp(12px,1.2vw,18px)]"
                />
              </Anchor>
            ) : null;
          })}
        </div>
      </header>

      <section id="rides" aria-labelledby="rides-heading" className="pt-24 desk:pt-32">
        <Lead id="rides-heading" heading={page.sections.rides} line={page.ridesLead} />
        <div className="mt-(--after-heading) wrap">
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
        <h2 id="clock-heading" className="rise type-huge">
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
