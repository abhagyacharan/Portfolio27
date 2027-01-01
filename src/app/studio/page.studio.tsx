import Link from 'next/link';
import { Plus } from 'lucide-react';
import { outingWhen } from '@/components/life/outing';
import { EntryList, type Row } from '@/components/studio/EntryList';
import { getPages } from '@/content';
import { listEntries } from '@/server/studio/entries';
import { publishState } from '@/server/studio/publish';

export default async function StudioPage() {
  const { changes } = await publishState();
  const { kinds } = getPages().moves.rides;
  const rows = listEntries().map((entry): Row => {
    const count = entry.photos.length;
    return {
      slug: entry.slug,
      title: entry.title,
      facts: `${kinds[entry.kind]}, ${outingWhen(entry)}, ${count} ${count === 1 ? 'photo' : 'photos'}`,
      cover: entry.cover.src,
      state: changes.find(({ slug }) => slug === entry.slug)?.what ?? null,
    };
  });
  return (
    <div className="wrap pt-10 pb-24">
      <div className="max-w-[860px]">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
          <h1 className="text-[clamp(34px,3.4vw,52px)] leading-[0.95] font-[650] tracking-[-0.04em]">
            Rides and trips
          </h1>
          <div className="flex gap-3">
            <Link href="/studio/new?kind=ride" className="button">
              <Plus aria-hidden="true" className="size-5" />
              New ride
            </Link>
            <Link href="/studio/new?kind=trip" className="button button-quiet">
              <Plus aria-hidden="true" className="size-5" />
              New trip
            </Link>
          </div>
        </div>
        <p className="mt-4 max-w-[62ch] text-[16px] text-ink-soft">
          Open one to edit it. They are in the order Life shows them; the first four also hang
          around its title. Drag one by its handle to move it.
        </p>
        {rows.length > 0 ? (
          <EntryList rows={rows} />
        ) : (
          <p className="mt-8 type-lede text-muted">Nothing here yet. Start with a new ride.</p>
        )}
      </div>
    </div>
  );
}
