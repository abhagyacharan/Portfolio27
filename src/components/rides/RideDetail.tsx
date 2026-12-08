import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Cell, Cells, Field, Section } from '@/components/ui';
import type { Pages, Ride } from '@/content';
import { Mdx } from '@/content/Mdx';
import { formatRideDate } from '@/lib/rides/format';
import { RideStats } from './RideStats';

/** A ride page on the grid: title and meta, the numbers on the blue field, places, write-up, photos. */
export function RideDetail({ ride, labels }: { ride: Ride; labels: Pages['moves']['rides'] }) {
  return (
    <>
      <Section as="header" marks>
        <Cells cols="wide">
          <Cell
            pad="none"
            className="flex flex-col px-6 pt-6 pb-10 desk:px-10 desk:pt-8 desk:pb-12"
          >
            <Link
              href="/moves"
              className="group inline-flex min-h-11 items-center gap-2 self-start text-sm text-muted no-underline transition-colors duration-200 ease-out-soft hover:text-ink"
            >
              <ArrowLeft aria-hidden="true" strokeWidth={1.75} className="size-3.5" />
              {labels.back}
            </Link>
            <h1 className="mt-10 type-display-l desk:mt-16">{ride.title}</h1>
            <p className="mt-6 type-lede text-ink">
              {ride.from} <span aria-hidden="true">→</span>
              <span className="sr-only">{labels.to}</span> {ride.to}
            </p>
          </Cell>
          <Cell pad="lg" className="flex flex-col justify-end gap-2">
            <p className="label">{labels.riddenOn}</p>
            <p className="type-title">
              <time dateTime={ride.date}>{formatRideDate(ride.date)}</time>
            </p>
            <p className="type-body text-muted">{ride.bike}</p>
            {ride.placeholder ? (
              <p className="label text-muted">{labels.placeholderLabel}</p>
            ) : null}
          </Cell>
        </Cells>
      </Section>

      <Section aria-label={labels.heading} className="reveal">
        <Field pad="none">
          <RideStats ride={ride} labels={labels} />
        </Field>
      </Section>

      <Section className="reveal">
        <Cells cols="wide">
          <Cell pad="lg" className="desk:py-14">
            <article>
              <Mdx source={ride.source} />
            </article>
          </Cell>
          <Cell pad="lg" className="flex flex-col gap-4 desk:py-14">
            <h2 className="label">{labels.places}</h2>
            <ol className="flex flex-col gap-2 type-body">
              <li>{ride.from}</li>
              {ride.places.map((place, index) => (
                <li key={index}>{place}</li>
              ))}
            </ol>
          </Cell>
        </Cells>
      </Section>

      {ride.photos.length > 0 ? (
        <Section aria-labelledby="ride-photos-heading" className="reveal">
          <Cell pad="lg">
            <h2 id="ride-photos-heading" className="mb-6 label">
              {labels.photos}
            </h2>
            <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 desk:grid-cols-3">
              {ride.photos.map((photo, index) => (
                <li key={index}>
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    width={800}
                    height={600}
                    loading="lazy"
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    className="aspect-[4/3] w-full rounded-lg object-cover"
                  />
                </li>
              ))}
            </ul>
          </Cell>
        </Section>
      ) : null}
    </>
  );
}
