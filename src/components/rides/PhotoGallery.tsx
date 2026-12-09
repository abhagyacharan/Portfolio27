'use client';

import Image from 'next/image';
import { useCallback, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { Dialog } from 'radix-ui';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/cn';
import { fillTemplate } from '@/lib/room/template';

type Photo = { src: string; alt: string };

export type GalleryLabels = {
  heading: string;
  open: string;
  previous: string;
  next: string;
  close: string;
  /** "{n} of {total}" */
  count: string;
  /** The last tile's label when there are more photos: "+{n} more" */
  more: string;
};

/** The grid shows at most this many: two rows of three on desktop, two of two on phones. The last
 *  one shown is blurred under a "+N more" when there are more photos than that. */
const DESK_MAX = 6;
const PHONE_MAX = 4;

function reducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * An entry's photos as a grid of thumbnails. Clicking one opens a viewer in the middle of the
 * screen (about 60% wide on desktop) over the blurred page: the photos sit in a row that scrolls
 * and snaps one at a time (swipe, trackpad, the arrow buttons or the arrow keys). Escape or the
 * close button closes it and focus goes back to the thumbnail.
 */
export function PhotoGallery({ photos, labels }: { photos: Photo[]; labels: GalleryLabels }) {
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

  return (
    <>
      <ul className="grid grid-cols-2 gap-3 desk:grid-cols-3 desk:gap-4">
        {photos.map((photo, index) => {
          // The "more" tile on each layout: the last one shown, when some are left over.
          const phoneMore = index === PHONE_MAX - 1 && photos.length > PHONE_MAX;
          const deskMore = index === DESK_MAX - 1 && photos.length > DESK_MAX;
          return (
            <li
              key={photo.src}
              className={cn(
                index >= PHONE_MAX && 'max-desk:hidden',
                index >= DESK_MAX && 'desk:hidden',
              )}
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
                className="group relative block w-full cursor-pointer overflow-hidden bg-surface-sunk"
              >
                <span className="sr-only">{fillTemplate(labels.open, { alt: photo.alt })}</span>
                {phoneMore || deskMore ? (
                  <span
                    className={cn(
                      'absolute inset-0 z-10 place-items-center bg-ink/35 text-bg',
                      phoneMore ? 'max-desk:grid' : 'max-desk:hidden',
                      deskMore ? 'desk:grid' : 'desk:hidden',
                    )}
                  >
                    <span className="type-title">
                      <span className="desk:hidden">
                        {fillTemplate(labels.more, { n: String(photos.length - (PHONE_MAX - 1)) })}
                      </span>
                      <span className="max-desk:hidden">
                        {fillTemplate(labels.more, { n: String(photos.length - (DESK_MAX - 1)) })}
                      </span>
                    </span>
                  </span>
                ) : null}
                <Image
                  src={photo.src}
                  alt=""
                  width={800}
                  height={600}
                  loading="lazy"
                  sizes="(min-width: 900px) 33vw, 50vw"
                  className={cn(
                    'aspect-[4/3] w-full object-cover transition-transform duration-500 ease-out-soft motion-safe:group-hover:scale-[1.03]',
                    phoneMore && 'max-desk:scale-110 max-desk:blur-[6px]',
                    deskMore && 'desk:scale-110 desk:blur-[6px]',
                  )}
                />
              </button>
            </li>
          );
        })}
      </ul>

      <Dialog.Root open={open !== null} onOpenChange={(value) => !value && setOpen(null)}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-ink/40 backdrop-blur-md data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
          {/* A dark panel (the ink theme) so the count, caption and buttons read on any photo. */}
          <Dialog.Content
            data-theme="dark"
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
            className="fixed top-1/2 left-1/2 z-50 flex w-[min(94vw,1100px)] -translate-x-1/2 -translate-y-1/2 flex-col gap-3 bg-bg p-3 text-ink outline-none data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-[0.98] desk:w-[60vw] desk:p-4"
          >
            <Dialog.Title className="sr-only">{labels.heading}</Dialog.Title>
            <div className="flex items-center justify-between gap-4">
              <p className="label text-ink" aria-live="polite">
                {fillTemplate(labels.count, {
                  n: String(current + 1),
                  total: String(photos.length),
                })}
              </p>
              <Dialog.Close asChild>
                <Button variant="ghost" size="icon" className="size-11">
                  <X aria-hidden="true" />
                  <span className="sr-only">{labels.close}</span>
                </Button>
              </Dialog.Close>
            </div>
            <div
              ref={stripMounted}
              // Which photo is showing, from the scroll position.
              onScroll={(event) => {
                const strip = event.currentTarget;
                setCurrent(Math.round(strip.scrollLeft / Math.max(1, strip.clientWidth)));
              }}
              className="flex snap-x snap-mandatory [scrollbar-width:none] overflow-x-auto overscroll-contain bg-surface-sunk [&::-webkit-scrollbar]:hidden"
            >
              {photos.map((photo, index) => (
                <figure key={photo.src} className="w-full shrink-0 snap-center">
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    width={1600}
                    height={1000}
                    sizes="(min-width: 900px) 60vw, 92vw"
                    priority={index === open}
                    className="aspect-[16/10] w-full object-contain"
                  />
                </figure>
              ))}
            </div>
            <div className="flex items-center justify-between gap-4">
              <p className="min-w-0 truncate type-body-s text-muted">{photos[current]?.alt}</p>
              {photos.length > 1 ? (
                <div className="flex shrink-0 gap-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-11"
                    disabled={current === 0}
                    onClick={() => goTo(current - 1)}
                  >
                    <ChevronLeft aria-hidden="true" />
                    <span className="sr-only">{labels.previous}</span>
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-11"
                    disabled={current === photos.length - 1}
                    onClick={() => goTo(current + 1)}
                  >
                    <ChevronRight aria-hidden="true" />
                    <span className="sr-only">{labels.next}</span>
                  </Button>
                </div>
              ) : null}
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
