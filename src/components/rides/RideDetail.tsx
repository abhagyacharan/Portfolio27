import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Cell, Cells, Field, Section } from '@/components/ui';
import type { Outing, Pages } from '@/content';
import { Mdx } from '@/content/Mdx';
import { OutingRoute, outingWhen } from './outing';
import { PhotoGallery } from './PhotoGallery';
import { RideStats } from './RideStats';

/**
 * An entry's page on the grid (a ride, trip or outing): title and meta, the numbers on the blue
 * field, places, write-up, then the photos, which open in a viewer.
 */
export function RideDetail({ ride, labels }: { ride: Outing; labels: Pages['moves']['rides'] }) {
  const isRide = ride.kind === 'ride';
  // A ride's places start where it set off; a trip lists only its own.
  const places = isRide ? [ride.from, ...ride.places] : ride.places;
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
              <OutingRoute outing={ride} labels={labels} />
            </p>
          </Cell>
          <Cell pad="lg" className="flex flex-col justify-end gap-2">
            <p className="label">{isRide ? labels.riddenOn : labels.when}</p>
            <p className="type-title">
              <time dateTime={ride.date}>{outingWhen(ride)}</time>
            </p>
            <p className="type-body text-muted">{isRide ? ride.bike : labels.kinds[ride.kind]}</p>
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
            {places.length > 0 ? (
              <>
                <h2 className="label">{labels.places}</h2>
                <ol className="flex flex-col gap-2 type-body">
                  {places.map((place, index) => (
                    <li key={index}>{place}</li>
                  ))}
                </ol>
              </>
            ) : null}
          </Cell>
        </Cells>
      </Section>

      {ride.photos.length > 0 ? (
        <Section aria-labelledby="ride-photos-heading" className="reveal">
          <Cell pad="lg">
            <h2 id="ride-photos-heading" className="mb-6 label">
              {labels.photos}
            </h2>
            <PhotoGallery
              photos={ride.photos}
              labels={{
                heading: labels.photos,
                open: labels.photoOpen,
                previous: labels.photoPrevious,
                next: labels.photoNext,
                close: labels.photoClose,
                count: labels.photoCount,
              }}
            />
          </Cell>
        </Section>
      ) : null}
    </>
  );
}
