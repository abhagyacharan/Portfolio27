import { CoverArt } from '@/components/live/CoverArt';
import { isCoverRoute } from '@/lib/live/cover';
import { Cell, Section } from '@/components/ui';
import type { MusicEntry } from '@/content';
import { cn } from '@/lib/cn';
import { PhoneMore } from './PhoneMore';

/*
 * Signal's ArtTile for covers that haven't arrived: a flat fill with one oversized numeral cropped
 * off the corner, plus an optional disc or stripe. The fills rotate so neighbours differ in both
 * the two- and three-column grids. No orange (spec phase 2.5 §2.3), no gradients. Full class
 * names so Tailwind sees them.
 */
const FILLS = [
  'bg-surface-alt text-ink',
  'bg-ink text-bg',
  'border-[1.5px] border-ink text-ink before:absolute before:top-[14%] before:left-[14%] before:aspect-square before:w-[44%] before:rounded-pill before:bg-current before:opacity-90',
  'bg-ink text-bg before:absolute before:inset-0 before:bg-[repeating-linear-gradient(-45deg,currentColor_0_10px,transparent_10px_26px)] before:opacity-25',
  'bg-surface-alt text-ink before:absolute before:top-[14%] before:left-[14%] before:aspect-square before:w-[44%] before:rounded-pill before:bg-current before:opacity-90',
  'border-[1.5px] border-ink text-ink before:absolute before:inset-0 before:bg-[repeating-linear-gradient(-45deg,currentColor_0_10px,transparent_10px_26px)] before:opacity-25',
];

function ArtTile({ index }: { index: number }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'relative aspect-square overflow-hidden [--opsz:96]',
        FILLS[index % FILLS.length],
      )}
    >
      <b className="absolute right-[-0.06em] bottom-[-0.2em] text-[clamp(72px,9vw,128px)] leading-none font-extrabold tracking-[-0.07em]">
        {String(index + 1).padStart(2, '0')}
      </b>
    </div>
  );
}

/** Phones show this many records, the rest behind a button. */
const PHONE_FIRST = 4;

const RECORD = 'flex min-w-0 reveal flex-col gap-3 rule-b rule-r p-4 desk:gap-3 desk:p-5';

function Record({ entry, index }: { entry: MusicEntry; index: number }) {
  return (
    <>
      {entry.cover ? (
        // Falls back to the record if the image fails to load.
        <CoverArt
          src={entry.cover}
          optimize={!isCoverRoute(entry.cover)}
          sizes="(min-width: 1280px) 180px, (min-width: 900px) 25vw, 45vw"
          className="aspect-square w-full"
        />
      ) : (
        <ArtTile index={index} />
      )}
      <div className="flex flex-col gap-0.5">
        {/* Long names stay tidy: the title at most two lines, the artists one, the full text on
            hover. Keeps every record in a row the same height. */}
        <span title={entry.title} className="line-clamp-2 type-body leading-[1.3] font-medium">
          {entry.link ? (
            <a
              href={entry.link}
              className="text-ink underline decoration-transparent underline-offset-[3px] transition-colors duration-200 ease-out-soft hover:decoration-ink"
            >
              {entry.title}
            </a>
          ) : (
            entry.title
          )}
        </span>
        <span title={entry.artist} className="line-clamp-1 type-body-s text-muted">
          {entry.artist}
        </span>
      </div>
    </>
  );
}

/** Two a row on phones, four on small desktops, eight on wide screens (so covers stay small). */
const GRID = '-mr-px -mb-px grid grid-cols-2 desk:grid-cols-4 xl:grid-cols-8';

/**
 * Life's albums grid (under the Music h2, so its own heading is an h3): eight records a row on wide screens, four on small desktops, two on
 * phones, one cell each divided by dashed rules, a square cover (square corners) and a caption.
 * Phones show the first four and a button for the rest.
 */
export function MusicGrid({
  heading,
  entries,
  moreLabels,
}: {
  heading: string;
  entries: MusicEntry[];
  moreLabels: { more: string; less: string };
}) {
  return (
    // A region inside Life's Music section: its h3 and the records.
    <section aria-labelledby="on-repeat-heading">
      <Section as="div" className="reveal">
        <Cell pad="none" className="px-6 py-6 desk:px-10 desk:py-8">
          <h3 id="on-repeat-heading" className="type-title">
            {heading}
          </h3>
        </Cell>
      </Section>
      <Section as="div">
        {/* Each cell draws its right and bottom rules; the clip hides the last column's and last
            row's, which the frame edge and the section rule already draw. `clip`, not `hidden`:
            a hidden box is a scroll container, which the records' scroll-driven fade-in would
            track instead of the page (some browsers then leave them invisible). */}
        <div className="overflow-clip">
          <PhoneMore
            className={GRID}
            first={PHONE_FIRST}
            labels={moreLabels}
            items={entries.map((entry, index) => ({
              key: `${entry.title}-${index}`,
              className: RECORD,
              node: <Record entry={entry} index={index} />,
            }))}
          />
        </div>
      </Section>
    </section>
  );
}
