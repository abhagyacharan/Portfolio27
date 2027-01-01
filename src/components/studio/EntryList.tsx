'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { GripVertical } from 'lucide-react';
import { cn } from '@/lib/cn';
import { moveTo } from '@/lib/studio/draft';
import { saveOrderAction } from '@/server/studio/actions';
import type { Change } from '@/server/studio/publish';
import { useSortable } from './use-sortable';

export type Row = {
  slug: string;
  title: string;
  /** "Trip, 17 to 21 March 2026, 12 photos" */
  facts: string;
  cover: string;
  state: Change['what'] | null;
};

const STATE = {
  new: 'Not on the site yet',
  changed: 'Changed since you published',
  moved: 'Moved since you published',
  removed: '',
} as const;

/** Every ride and trip, in the order of Life. */
export function EntryList({ rows }: { rows: Row[] }) {
  const [order, setOrder] = useState(() => rows.map(({ slug }) => slug));
  const [note, setNote] = useState('');
  // What the last drop or step left, for saving: state is only there after the next render.
  const latest = useRef(order);
  const saved = useRef(order.join());
  const saving = useRef(Promise.resolve());

  const reorder = (change: (list: string[]) => string[]) => {
    latest.current = change(latest.current);
    setOrder(latest.current);
  };
  const { held, item, handle } = useSortable({
    onMove: (slug, over) => reorder((list) => moveTo(list, list.indexOf(slug), list.indexOf(over))),
    onStep: (slug, by) =>
      reorder((list) => moveTo(list, list.indexOf(slug), list.indexOf(slug) + by)),
    onDrop: () => {
      const next = latest.current;
      if (next.join() === saved.current) return;
      saved.current = next.join();
      // One at a time, so the last order is the one that stays.
      saving.current = saving.current
        .then(() => saveOrderAction(next))
        .then(() => setNote('Order saved on this computer.'))
        .catch(() => setNote('The order could not be saved. Is the Studio window still open?'));
    },
  });

  const bySlug = new Map(rows.map((row) => [row.slug, row]));
  return (
    <>
      <p role="status" className="min-h-6 text-[15px] text-ink-soft">
        {note}
      </p>
      <ul className="mt-2 border-t border-line">
        {order.map((slug, index) => {
          const row = bySlug.get(slug);
          if (!row) return null;
          return (
            <li
              key={slug}
              ref={item(slug)}
              className={cn(
                'relative flex items-center gap-4 border-b border-line py-3',
                held === slug && 'bg-sunk',
              )}
            >
              <button
                type="button"
                {...handle(slug)}
                aria-label={`Move ${row.title}, now ${index + 1} of ${order.length}`}
                className="relative z-1 grid size-11 shrink-0 cursor-grab touch-none place-items-center rounded-[10px] text-muted hover:text-ink active:cursor-grabbing"
              >
                <GripVertical aria-hidden="true" className="size-5" />
              </button>
              {/* eslint-disable-next-line @next/next/no-img-element -- a local file */}
              <img
                src={row.cover}
                alt=""
                draggable={false}
                className="aspect-[4/3] w-24 shrink-0 rounded-[10px] bg-sunk object-cover sm:w-28"
              />
              <div className="min-w-0 flex-1">
                <h2 className="type-title">
                  <Link
                    href={`/studio/${slug}`}
                    className="no-underline before:absolute before:inset-0 hover:text-blue"
                  >
                    {row.title}
                  </Link>
                </h2>
                <p className="mt-1 text-[15px] text-muted">{row.facts}</p>
                {row.state ? (
                  <p className="mt-0.5 text-[15px] font-medium text-orange-text">
                    {STATE[row.state]}
                  </p>
                ) : null}
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
