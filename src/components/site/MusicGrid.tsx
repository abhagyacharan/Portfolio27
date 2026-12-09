import Image from 'next/image';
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

/** Phones show this many records, the rest behind a button; a multiple of both column counts. */
const PHONE_FIRST = 4;

function Record({ entry, index }: { entry: MusicEntry; index: number }) {
  return (
    <li className="flex min-w-0 reveal flex-col gap-3 rule-b rule-r p-4 desk:gap-4 desk:p-6">
      {entry.cover ? (
        <div className="relative aspect-square overflow-hidden bg-surface-sunk">
          <Image
            src={entry.cover}
            unoptimized={isCoverRoute(entry.cover)}
            alt=""
            fill
            sizes="(min-width: 900px) 300px, 45vw"
            className="object-cover"
          />
        </div>
      ) : (
        <ArtTile index={index} />
      )}
      <div className="flex flex-col gap-0.5">
        <span className="type-body leading-[1.3] font-medium">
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
        <span className="type-body-s text-muted">{entry.artist}</span>
      </div>
    </li>
  );
}

const GRID = '-mr-px -mb-px grid grid-cols-2 desk:grid-cols-4';

/**
 * The music page's grid: four records a row on desktop (two on phones), one cell each divided by
 * dashed rules, a square cover (square corners) and a caption. Phones show the first four and a
 * button for the rest.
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
  const first = entries.slice(0, PHONE_FIRST);
  const rest = entries.slice(PHONE_FIRST);
  return (
    <>
      <Section className="reveal">
        <Cell pad="none" className="px-6 py-6 desk:px-10 desk:py-8">
          <h2 id="on-repeat-heading" className="type-title">
            {heading}
          </h2>
        </Cell>
      </Section>
      <Section aria-labelledby="on-repeat-heading">
        {/* Each cell draws its right and bottom rules; the clip hides the last column's and last
            row's, which the frame edge and the section rule already draw. */}
        <div className="overflow-hidden">
          <ul className={GRID}>
            {first.map((entry, index) => (
              <Record key={`${entry.title}-${index}`} entry={entry} index={index} />
            ))}
          </ul>
          {rest.length > 0 ? (
            <PhoneMore labels={moreLabels}>
              <ul className={GRID}>
                {rest.map((entry, index) => (
                  <Record
                    key={`${entry.title}-${index}`}
                    entry={entry}
                    index={index + PHONE_FIRST}
                  />
                ))}
              </ul>
            </PhoneMore>
          ) : null}
        </div>
      </Section>
    </>
  );
}
