import 'server-only';
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { serialize } from 'next-mdx-remote/serialize';
import { loadRides, type Outing } from '@/content/loaders';
import { rideFrontmatterSchema } from '@/content/schemas';
import {
  checkDraft,
  minutesOf,
  PHOTO_FILE,
  placesOf,
  SLUG,
  type Draft,
  type Problems,
} from '@/lib/studio/draft';
import { rideFile, unescapeStory, type Front } from './file';

/** Where everything is. The tests give a folder of their own. */
export type Places = { content: string; photos: string; waiting: string; removed: string };

export function places(root = process.cwd()): Places {
  return {
    content: path.join(root, 'content'),
    photos: path.join(root, 'public', 'rides'),
    // data/ is never committed. Photos wait here until the entry they were added to is saved.
    waiting: path.join(root, 'data', 'studio', 'waiting'),
    // What was taken out, kept just in case.
    removed: path.join(root, 'data', 'studio', 'removed'),
  };
}

const fileOf = (at: Places, slug: string) => path.join(at.content, 'rides', `${slug}.mdx`);

function readFront(at: Places, slug: string): { front: Front; story: string } {
  const { data, content } = matter(readFileSync(fileOf(at, slug), 'utf8'), {});
  const day = (value: unknown) =>
    value instanceof Date ? value.toISOString().slice(0, 10) : (value as string | undefined);
  const front = {
    ...data,
    kind: data.kind ?? 'ride',
    places: data.places ?? [],
    photos: data.photos ?? [],
    date: day(data.date),
    endDate: day(data.endDate),
  } as Front;
  return { front, story: unescapeStory(content.trim()) };
}

/** Moves things out of the site into data/studio/removed/, in a folder of their own. */
function putAway(at: Places, slug: string, files: string[]): void {
  const there = files.filter((file) => existsSync(file));
  if (there.length === 0) return;
  const folder = path.join(at.removed, `${slug}-${new Date().toISOString().replace(/\D/g, '')}`);
  mkdirSync(folder, { recursive: true });
  for (const file of there) {
    copyFileSync(file, path.join(folder, path.basename(file)));
    rmSync(file);
  }
}

export function emptyDraft(kind: Draft['kind'], today: string): Draft {
  return {
    kind,
    title: '',
    slug: '',
    date: today,
    endDate: '',
    where: '',
    from: 'Hyderabad',
    to: '',
    distanceKm: '',
    hours: '',
    minutes: '',
    bike: 'Triumph Speed 400',
    places: '',
    story: '',
    photos: [],
    cover: '',
  };
}

/** An entry as the form shows it, or null when there is none. */
export function readDraft(slug: string, at = places()): Draft | null {
  if (!SLUG.test(slug) || !existsSync(fileOf(at, slug))) return null;
  const { front, story } = readFront(at, slug);
  // A cover that is not among the photos joins them, or saving would lose it.
  const pictures = front.photos.some(({ src }) => src === front.cover.src)
    ? front.photos
    : [front.cover, ...front.photos];
  const blank = emptyDraft(front.kind, front.date);
  return {
    ...blank,
    title: front.title,
    slug,
    endDate: front.endDate ?? '',
    where: front.where ?? '',
    from: front.from ?? blank.from,
    to: front.to ?? '',
    distanceKm: front.distanceKm ? String(front.distanceKm) : '',
    hours: front.duration ? String(Math.floor(front.duration / 60)) : '',
    minutes: front.duration ? String(front.duration % 60) : '',
    bike: front.bike ?? blank.bike,
    places: front.places.join('\n'),
    story,
    photos: pictures.map(({ src, alt }) => ({ file: path.posix.basename(src), alt, src })),
    cover: path.posix.basename(front.cover.src),
  };
}

export type Saved = { ok: true; draft: Draft } | { ok: false; problems: Problems };

/**
 * Writes an entry and its photos into the site's own folders. `was` is its address when it exists
 * already; a new one goes to the top of Life. Nothing is written unless all of it is right.
 */
export async function saveDraft(draft: Draft, was: string | null, at = places()): Promise<Saved> {
  const slug = was ?? draft.slug;
  const problems = checkDraft({ ...draft, slug });
  if (was === null && !problems.slug && existsSync(fileOf(at, slug))) {
    problems.slug = 'Another ride or trip has this address. Pick another.';
  }
  if (was !== null && SLUG.test(was) && !existsSync(fileOf(at, was))) {
    problems.form = 'This entry is no longer there. Go back to the list.';
  }
  const folder = path.join(at.photos, slug);
  const fresh: string[] = [];
  for (const { file } of draft.photos) {
    if (!PHOTO_FILE.test(file)) problems.photos = `"${file}" is not a photo of the Studio.`;
    else if (existsSync(path.join(folder, file))) continue;
    else if (existsSync(path.join(at.waiting, file))) fresh.push(file);
    else problems.photos = `${file} is missing. Take it out and add it again.`;
  }
  if (Object.keys(problems).length > 0) return { ok: false, problems };

  const old = was ? readFront(at, was).front : null;
  const src = (file: string) => `/rides/${slug}/${file}`;
  const pictures = draft.photos.map(({ file, alt }) => ({ src: src(file), alt: alt.trim() }));
  const isRide = draft.kind === 'ride';
  const front: Front = {
    kind: draft.kind,
    title: draft.title.trim(),
    date: draft.date,
    order: old?.order,
    ...(isRide
      ? {
          from: draft.from.trim(),
          to: draft.to.trim(),
          distanceKm: Number(draft.distanceKm),
          duration: minutesOf(draft),
          avgSpeedKmh: old?.avgSpeedKmh,
          bike: draft.bike.trim(),
        }
      : { endDate: draft.endDate || undefined, where: draft.where.trim() }),
    places: placesOf(draft),
    placeholder: old?.placeholder,
    cover: pictures.find((picture) => picture.src === src(draft.cover))!,
    photos: pictures,
  };

  // The checks the site itself makes when it builds: the fields, then the story.
  const text = await rideFile(front, draft.story);
  const read = matter(text, {});
  const checked = rideFrontmatterSchema.safeParse({
    ...read.data,
    date: draft.date,
    ...(front.endDate ? { endDate: front.endDate } : {}),
  });
  if (!checked.success) {
    const [issue] = checked.error.issues;
    return { ok: false, problems: { form: `${issue?.path.join('.')}: ${issue?.message}` } };
  }
  try {
    await serialize(read.content);
  } catch {
    return {
      ok: false,
      problems: {
        story:
          'The site cannot read this text. Look for stray symbols, or a line that starts with "import" or "export".',
      },
    };
  }

  mkdirSync(folder, { recursive: true });
  for (const file of fresh) copyFileSync(path.join(at.waiting, file), path.join(folder, file));
  mkdirSync(path.join(at.content, 'rides'), { recursive: true });
  writeFileSync(fileOf(at, slug), text);
  for (const file of fresh) rmSync(path.join(at.waiting, file), { force: true });

  // Photos this entry had and no longer has.
  const kept = new Set([front.cover, ...front.photos].map((picture) => picture.src));
  const dropped = old ? [old.cover, ...old.photos].filter((picture) => !kept.has(picture.src)) : [];
  putAway(
    at,
    slug,
    [...new Set(dropped.map((picture) => path.posix.basename(picture.src)))].map((file) =>
      path.join(folder, file),
    ),
  );

  if (was === null) {
    const others = loadRides(at.content).filter((entry) => entry.slug !== slug);
    await saveOrder([slug, ...others.map((entry) => entry.slug)], at);
  }
  return { ok: true, draft: readDraft(slug, at)! };
}

/** Puts the entries of Life in this order. Any that are not named keep their place after them. */
export async function saveOrder(slugs: string[], at = places()): Promise<void> {
  const known = loadRides(at.content).map((entry) => entry.slug);
  const order = [...new Set([...slugs.filter((slug) => known.includes(slug)), ...known])];
  for (const [index, slug] of order.entries()) {
    const { front, story } = readFront(at, slug);
    if (front.order === index + 1) continue;
    writeFileSync(fileOf(at, slug), await rideFile({ ...front, order: index + 1 }, story));
  }
}

/** Takes an entry off the site. Its file and photos go to data/studio/removed/. */
export async function removeEntry(slug: string, at = places()): Promise<void> {
  if (!SLUG.test(slug) || !existsSync(fileOf(at, slug))) return;
  const folder = path.join(at.photos, slug);
  const photos = existsSync(folder)
    ? readdirSync(folder, { withFileTypes: true })
        .filter((item) => item.isFile())
        .map((item) => path.join(folder, item.name))
    : [];
  putAway(at, slug, [fileOf(at, slug), ...photos]);
  if (existsSync(folder) && readdirSync(folder).length === 0) rmSync(folder, { recursive: true });
  // The others close the gap.
  await saveOrder([], at);
}

export function listEntries(at = places()): Outing[] {
  return loadRides(at.content);
}
