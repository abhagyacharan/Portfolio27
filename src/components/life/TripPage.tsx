import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import type { Outing, Pages } from '@/content';
import { Mdx } from '@/content/Mdx';
import { OutingRoute, outingSize, outingTime, outingWhen } from './outing';
import { PhotoWall } from './PhotoWall';

/** A ride's or trip's own page: its name, the facts, the cover, the write-up, every photo. */
export function TripPage({ outing, labels }: { outing: Outing; labels: Pages['moves']['rides'] }) {
  const isRide = outing.kind === 'ride';
  const time = outingTime(outing, labels);
  // A ride's places start where it set off; a trip lists only its own.
  const places = isRide ? [outing.from, ...outing.places] : outing.places;
  const cover = outing.photos.find(({ src }) => src === outing.cover.src);
  return (
    <>
      <header className="wrap pt-[calc(var(--header)+20px)] desk:pt-[calc(var(--header)+44px)]">
        <Link
          href="/life#rides"
          className="relative z-1 inline-flex min-h-11 items-center gap-2 quiet-link text-[17px] font-semibold"
        >
          <ArrowLeft aria-hidden="true" className="size-5" />
          {labels.back}
        </Link>
        <h1 className="mt-3 type-huge desk:text-[min(12vw,200px)]">{outing.title}</h1>
        <div className="mt-6 flex flex-col justify-between gap-x-12 gap-y-1 type-lede desk:mt-9 desk:flex-row">
          <p className="font-semibold">
            <OutingRoute outing={outing} labels={labels} />
          </p>
          <p className="flex flex-wrap gap-x-6 text-ink-soft tabular-nums">
            <time dateTime={outing.date}>{outingWhen(outing)}</time>
            <span>{outingSize(outing, labels)}</span>
            {time ? <span>{time}</span> : null}
            {isRide ? <span>{outing.bike}</span> : null}
          </p>
        </div>
        <div className="stage mt-9 overflow-clip desk:mt-14">
          <Image
            src={outing.cover.src}
            alt={outing.cover.alt}
            width={cover?.width ?? 1600}
            height={cover?.height ?? 1000}
            priority
            sizes="(min-width: 900px) 1400px, 100vw"
            className="cover-drift h-auto w-full desk:max-h-[86svh] desk:object-cover"
          />
        </div>
      </header>

      <div className="grid gap-14 wrap py-20 desk:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] desk:gap-[8vw] desk:py-36">
        <article>
          <Mdx source={outing.source} variant="lead" />
        </article>
        {places.length > 0 ? (
          <div>
            <h2 className="type-title">{labels.places}</h2>
            <ol className="relative mt-5 flex flex-col gap-3.5 before:absolute before:top-3 before:bottom-4 before:left-[7px] before:w-0.5 before:bg-ink">
              {places.map((place, index) => (
                <li key={index} className="relative pl-9 type-lede">
                  <span
                    aria-hidden="true"
                    className="absolute top-[0.4em] left-0 size-4 rounded-full border-[3px] border-ink bg-bg"
                  />
                  {place}
                </li>
              ))}
            </ol>
          </div>
        ) : null}
      </div>

      {outing.photos.length > 0 ? (
        <section aria-labelledby="photos-heading" className="wrap pb-32 desk:pb-44">
          <h2 id="photos-heading" className="mb-8 type-big desk:mb-14">
            {labels.photos}
          </h2>
          <PhotoWall
            photos={outing.photos}
            labels={{
              heading: labels.photos,
              open: labels.photoOpen,
              previous: labels.photoPrevious,
              next: labels.photoNext,
              close: labels.photoClose,
              count: labels.photoCount,
            }}
          />
        </section>
      ) : null}
    </>
  );
}
