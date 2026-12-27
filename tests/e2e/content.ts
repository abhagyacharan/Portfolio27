import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';

// The owner's content changes often, so the tests read what they expect from content/ instead of
// pinning today's rides and copy.

const root = path.join(process.cwd(), 'content');

export const pages = JSON.parse(readFileSync(path.join(root, 'pages.json'), 'utf8'));
export const demos = JSON.parse(readFileSync(path.join(root, 'demos.json'), 'utf8'));
export const site = JSON.parse(readFileSync(path.join(root, 'site.json'), 'utf8'));

type Entry = {
  slug: string;
  kind: 'ride' | 'trip' | 'outing';
  title: string;
  date: string;
  order?: number;
  where?: string;
  places: string[];
  photos: unknown[];
  distanceKm?: number;
  bike?: string;
};

/** Every ride and trip, in the order Life shows them (numbered first, then newest first). */
export const rides: Entry[] = readdirSync(path.join(root, 'rides'))
  .filter((name) => name.endsWith('.mdx'))
  .map((name) => {
    const { data } = matter(readFileSync(path.join(root, 'rides', name), 'utf8'));
    const date =
      data.date instanceof Date ? data.date.toISOString().slice(0, 10) : String(data.date);
    return {
      places: [],
      photos: [],
      ...data,
      kind: data.kind ?? 'ride',
      date,
      slug: name.replace(/\.mdx$/, ''),
    } as unknown as Entry;
  })
  .sort(
    (a, b) =>
      (a.order ?? Infinity) - (b.order ?? Infinity) ||
      b.date.localeCompare(a.date) ||
      a.slug.localeCompare(b.slug),
  );

export const firstTrip = rides.find((entry) => entry.kind === 'trip');
export const firstRide = rides.find((entry) => entry.kind === 'ride');

/** A page title from content: `{ before, accent, after }` or a plain string. */
export function titleText(title: string | { before: string; accent: string; after?: string }) {
  return typeof title === 'string' ? title : `${title.before}${title.accent}${title.after ?? ''}`;
}
