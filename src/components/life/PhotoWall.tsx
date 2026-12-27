'use client';

import Image from 'next/image';
import { useCallback, useRef, useState, type CSSProperties } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { Dialog } from 'radix-ui';
import type { Photo } from '@/content/schemas';
import { hangPhotos, type Place } from '@/lib/rides/wall';
import { fillTemplate } from '@/lib/template';

export type GalleryLabels = {
  heading: string;
  open: string;
  previous: string;
  next: string;
  close: string;
  /** "{n} of {total}" */
  count: string;
};

const ICON =
  'grid size-12 shrink-0 cursor-pointer place-items-center rounded-full bg-trackr-well text-trackr-ink transition-[scale] duration-400 ease-spring active:scale-90 disabled:pointer-events-none disabled:opacity-40 [&>svg]:size-5';

const share = (part: number) => `${(part * 100).toFixed(3)}%`;
/** Its place as custom properties: `.wall` in globals.css picks the two or the three columns. */
const at = ({ left, top, width, height }: Place, size: '' | '-wide') =>
  ({
    [`--x${size}`]: share(left),
    [`--y${size}`]: share(top),
    [`--w${size}`]: share(width),
    [`--h${size}`]: share(height),
  }) as CSSProperties;

function reducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * A trip's photos, each in its own proportions. Clicking one opens a viewer over the dimmed page: the
 * photos sit in a row that scrolls and snaps one at a time (swipe, trackpad, the arrow buttons or the
 * arrow keys). Escape or the close button closes it and focus goes back to the photo.
 */
export function PhotoWall({ photos, labels }: { photos: Photo[]; labels: GalleryLabels }) {
  const [open, setOpen] = useState<number | null>(null);
  const [current, setCurrent] = useState(0);
  const stripRef = useRef<HTMLDivElement | null>(null);
  // The thumbnails, so closing can hand focus back to the one that opened the viewer.
  const thumbs = useRef<(HTMLButtonElement | null)[]>([]);
  const opened = useRef(0);

  const goTo = useCallback(
    (index: number, smooth = true) => {
      const strip = stripRef.current;
      if (!strip) return;
      const target = Math.max(0, Math.min(photos.length - 1, index));
      strip.scrollTo({
        left: target * strip.clientWidth,
        behavior: smooth && !reducedMotion() ? 'smooth' : 'auto',
      });
    },
    [photos.length],
  );

  // Opening: jump straight to the clicked photo once the strip exists.
  const stripMounted = useCallback(
    (node: HTMLDivElement | null) => {
      stripRef.current = node;
      if (node && open !== null) {
        node.scrollLeft = open * node.clientWidth;
        setCurrent(open);
      }
    },
    [open],
  );

  const narrow = hangPhotos(photos, 2);
  const wide = hangPhotos(photos, 3);
  return (
    <>
      <ul
        className="wall"
        style={{ '--tall': narrow.tall, '--tall-wide': wide.tall } as CSSProperties}
      >
        {photos.map((photo, index) => (
          <li
            key={photo.src}
            style={{ ...at(narrow.places[index]!, ''), ...at(wide.places[index]!, '-wide') }}
          >
            <button
              type="button"
              ref={(node) => {
                thumbs.current[index] = node;
              }}
              onClick={() => {
                opened.current = index;
                setOpen(index);
              }}
              className="group block size-full cursor-pointer overflow-hidden rounded-[clamp(10px,1.1vw,16px)] bg-sunk"
            >
              <span className="sr-only">{fillTemplate(labels.open, { alt: photo.alt })}</span>
              <Image
                src={photo.src}
                alt=""
                width={photo.width}
                height={photo.height}
                loading="lazy"
                sizes="(min-width: 900px) 33vw, 50vw"
                className="size-full object-cover transition-[scale] duration-700 ease-out-soft motion-safe:group-hover:scale-[1.03]"
              />
            </button>
          </li>
        ))}
      </ul>

      <Dialog.Root open={open !== null} onOpenChange={(value) => !value && setOpen(null)}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-trackr-bg/85 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
          {/* Dark in either theme, so the count, caption and buttons read beside any photo. */}
          <Dialog.Content
            aria-describedby={undefined}
            onCloseAutoFocus={(event) => {
              event.preventDefault();
              thumbs.current[opened.current]?.focus();
            }}
            onKeyDown={(event) => {
              if (event.key === 'ArrowRight') {
                event.preventDefault();
                goTo(current + 1);
              } else if (event.key === 'ArrowLeft') {
                event.preventDefault();
                goTo(current - 1);
              }
            }}
            className="fixed top-1/2 left-1/2 z-50 flex w-[min(94vw,1240px)] -translate-x-1/2 -translate-y-1/2 flex-col gap-3 rounded-[24px] bg-trackr-bg p-4 text-trackr-ink outline-none [--focus:var(--trackr-ink)] data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-[0.97] desk:p-5"
          >
            <Dialog.Title className="sr-only">{labels.heading}</Dialog.Title>
            <div className="flex items-center justify-between gap-4">
              <p className="type-body font-semibold tabular-nums" aria-live="polite">
                {fillTemplate(labels.count, {
                  n: String(current + 1),
                  total: String(photos.length),
                })}
              </p>
              <Dialog.Close asChild>
                <button type="button" className={ICON}>
                  <X aria-hidden="true" />
                  <span className="sr-only">{labels.close}</span>
                </button>
              </Dialog.Close>
            </div>
            <div
              ref={stripMounted}
              // Which photo is showing, from the scroll position.
              onScroll={(event) => {
                const strip = event.currentTarget;
                setCurrent(Math.round(strip.scrollLeft / Math.max(1, strip.clientWidth)));
              }}
              className="flex snap-x snap-mandatory [scrollbar-width:none] overflow-x-auto overscroll-contain rounded-[14px] [&::-webkit-scrollbar]:hidden"
            >
              {photos.map((photo, index) => (
                <figure key={photo.src} className="w-full shrink-0 snap-center">
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    width={1600}
                    height={1000}
                    sizes="94vw"
                    priority={index === open}
                    className="aspect-[4/5] w-full object-contain desk:aspect-auto desk:h-[min(74svh,760px)]"
                  />
                </figure>
              ))}
            </div>
            <div className="flex items-center justify-between gap-4">
              <p className="min-w-0 truncate type-body font-semibold">{photos[current]?.alt}</p>
              {photos.length > 1 ? (
                <div className="flex shrink-0 gap-2">
                  <button
                    type="button"
                    className={ICON}
                    disabled={current === 0}
                    onClick={() => goTo(current - 1)}
                  >
                    <ChevronLeft aria-hidden="true" />
                    <span className="sr-only">{labels.previous}</span>
                  </button>
                  <button
                    type="button"
                    className={ICON}
                    disabled={current === photos.length - 1}
                    onClick={() => goTo(current + 1)}
                  >
                    <ChevronRight aria-hidden="true" />
                    <span className="sr-only">{labels.next}</span>
                  </button>
                </div>
              ) : null}
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
