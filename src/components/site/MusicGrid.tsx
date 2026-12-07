import Image from 'next/image';
import type { MusicEntry } from '@/content';
import { cn } from '@/lib/cn';

// Gradient tiles stand in for covers (tokens --tile-1..8). Full class names so Tailwind sees them.
const TILES = [
  'bg-[image:var(--tile-1)]',
  'bg-[image:var(--tile-2)]',
  'bg-[image:var(--tile-3)]',
  'bg-[image:var(--tile-4)]',
  'bg-[image:var(--tile-5)]',
  'bg-[image:var(--tile-6)]',
  'bg-[image:var(--tile-7)]',
  'bg-[image:var(--tile-8)]',
];

export function MusicGrid({ heading, entries }: { heading: string; entries: MusicEntry[] }) {
  return (
    <section aria-labelledby="on-repeat-heading" className="mt-9 desk:mt-14">
      <h2
        id="on-repeat-heading"
        className="mb-5 text-[22px] leading-[1.3] font-medium tracking-[-0.015em]"
      >
        {heading}
      </h2>
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(140px,1fr))] gap-x-4 gap-y-6 desk:grid-cols-[repeat(auto-fill,minmax(220px,1fr))] desk:gap-x-5 desk:gap-y-8">
        {entries.map((entry, index) => (
          <li key={`${entry.title}-${index}`} className="flex flex-col gap-2.5">
            <div
              className={cn(
                'relative aspect-square overflow-hidden rounded-md border border-glass-line shadow-card',
                !entry.cover && TILES[index % TILES.length],
              )}
            >
              {entry.cover ? (
                <Image
                  src={entry.cover}
                  alt=""
                  fill
                  sizes="(min-width: 900px) 240px, 45vw"
                  className="object-cover"
                />
              ) : null}
            </div>
            <div className="flex flex-col">
              <span className="text-[15px] leading-[1.35] font-medium">
                {entry.link ? (
                  <a
                    href={entry.link}
                    className="text-ink no-underline transition-colors duration-200 ease-out-soft hover:text-teal"
                  >
                    {entry.title}
                  </a>
                ) : (
                  entry.title
                )}
              </span>
              <span className="text-sm text-muted">{entry.artist}</span>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
