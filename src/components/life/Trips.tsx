import type { CSSProperties } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Loose } from '@/components/parts/Loose';
import type { Outing, Pages } from '@/content';
import type { Photo } from '@/content/schemas';
import { cn } from '@/lib/cn';
import { pickPhotos } from '@/lib/rides/photos';
import { OutingRoute, outingSize, outingTime, outingWhen } from './outing';

/** How wide a row of photos is for its height. */
const WIDE = 2.9;

/** A photo at its own proportions, filling the width it is given. */
function Shot({ photo }: { photo: Photo }) {
  return (
    <Image
      src={photo.src}
      alt={photo.alt}
      width={photo.width}
      height={photo.height}
      draggable={false}
      sizes="(min-width: 900px) 40vw, 60vw"
      className="block h-auto w-full rounded-[clamp(12px,1.2vw,18px)]"
    />
  );
}

/** The ways the other photos of a trip slide in. */
const FROM = [
  { '--dy': '140px', '--dr': '4deg' },
  { '--dy': '200px', '--dr': '-4deg' },
  { '--dy': '170px', '--dr': '5deg' },
] as unknown as CSSProperties[];

/**
 * Rides and trips: each a big title, its facts, and a row of its photos at one height. The first
 * photo of every row starts out loose, around the title of the page.
 */
export function Trips({ outings, labels }: { outings: Outing[]; labels: Pages['moves']['rides'] }) {
  return (
    <ul className="flex flex-col gap-28 desk:gap-36">
      {outings.map((outing) => {
        const time = outingTime(outing, labels);
        const [first, ...rest] = pickPhotos(outing.photos, outing.cover.src, WIDE);
        return (
          <li key={outing.slug} data-frame="" className="group relative">
            <div className="flex flex-col gap-x-12 gap-y-4 desk:flex-row desk:items-end desk:justify-between">
              <h3 className="type-big">
                {/* The whole entry is the link. */}
                <Link
                  href={`/life/${outing.slug}`}
                  className="text-ink no-underline before:absolute before:inset-0 before:z-1"
                >
                  {outing.title}
                  <ArrowRight
                    aria-hidden="true"
                    strokeWidth={2.5}
                    className="ml-[0.16em] inline-block size-[0.62em] align-[-0.03em] text-blue transition-[translate] duration-500 ease-spring group-hover:translate-x-[0.14em]"
                  />
                </Link>
              </h3>
              <div className="rise type-lede text-ink-soft desk:text-right">
                <p>
                  <OutingRoute outing={outing} labels={labels} />
                </p>
                <p className="tabular-nums">
                  <time dateTime={outing.date}>{outingWhen(outing)}</time>,{' '}
                  {outingSize(outing, labels)}
                  {time ? `, ${time}` : null}
                </p>
              </div>
            </div>
            <div className="mt-7 flex gap-2.5 max-desk:flex-wrap desk:mt-8 desk:gap-4">
              {first ? (
                <div
                  className="min-w-0 max-desk:!basis-full"
                  style={{ flex: `${first.width / first.height} 1 0` }}
                >
                  <Loose id={`trip-${outing.slug}`} className="w-full">
                    <Shot photo={first} />
                  </Loose>
                </div>
              ) : null}
              {rest.map((photo, index) => (
                <div
                  key={photo.src}
                  className={cn('assemble min-w-0', index > 1 && 'max-desk:hidden')}
                  style={{
                    ...FROM[index % FROM.length],
                    flex: `${photo.width / photo.height} 1 0`,
                  }}
                >
                  <Shot photo={photo} />
                </div>
              ))}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
