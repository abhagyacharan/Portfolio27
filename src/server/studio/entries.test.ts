import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import matter from 'gray-matter';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

import {
  emptyDraft,
  listEntries,
  places,
  readDraft,
  removeEntry,
  saveDraft,
  saveOrder,
} from './entries';
import type { Draft } from '@/lib/studio/draft';

let root: string;
let at: ReturnType<typeof places>;
const real = path.join(process.cwd(), 'content', 'rides');
const slugs = readdirSync(real).map((file) => file.replace(/\.mdx$/, ''));
const text = (slug: string) => readFileSync(path.join(at.content, 'rides', `${slug}.mdx`), 'utf8');
const wait = (...files: string[]) => {
  mkdirSync(at.waiting, { recursive: true });
  for (const file of files) writeFileSync(path.join(at.waiting, file), file);
};

const draft = (over: Partial<Draft> = {}): Draft => ({
  ...emptyDraft('ride', '2027-01-10'),
  title: "Rider's day",
  slug: 'riders-day',
  to: 'Srisailam: the ghats',
  distanceKm: '232.5',
  hours: '5',
  minutes: '30',
  places: 'Mannanur\nYes',
  story: 'Under 5 hours <3 {really}.\n\nThen home.',
  photos: [
    { file: 'photo-a.jpg', alt: "The bike's shadow", src: '' },
    { file: 'photo-b.jpg', alt: 'The dam', src: '' },
  ],
  cover: 'photo-b.jpg',
  ...over,
});

beforeEach(() => {
  root = mkdtempSync(path.join(tmpdir(), 'studio-'));
  at = places(root);
  cpSync(real, path.join(at.content, 'rides'), { recursive: true });
  // Their photos only have to be there.
  for (const slug of slugs) {
    mkdirSync(path.join(at.photos, slug), { recursive: true });
    for (const { file } of readDraft(slug, at)!.photos) {
      writeFileSync(path.join(at.photos, slug, file), file);
    }
  }
});
afterEach(() => rmSync(root, { recursive: true, force: true }));

describe('entries that are already there', () => {
  it.each(slugs)('%s comes out of the form exactly as it went in', async (slug) => {
    const parts = () => {
      const { data, content } = matter(text(slug), {});
      return { data, content: content.trim() };
    };
    const before = parts();
    const saved = await saveDraft(readDraft(slug, at)!, slug, at);
    expect(saved.ok).toBe(true);
    expect(parts()).toEqual(before);
    const written = text(slug);
    await saveDraft(readDraft(slug, at)!, slug, at);
    expect(text(slug)).toBe(written);
  });

  it('puts the photos in the new order, and a dropped one away', async () => {
    // Whatever is on Life today: the one with the most photos.
    const old = slugs
      .map((slug) => readDraft(slug, at)!)
      .sort((a, b) => b.photos.length - a.photos.length)[0]!;
    const { slug } = old;
    const gone = old.photos.find(({ file }) => file !== old.cover)!;
    const photos = old.photos.filter((photo) => photo !== gone).reverse();
    await saveDraft({ ...old, photos }, slug, at);
    expect(readDraft(slug, at)!.photos.map(({ file }) => file)).toEqual(
      photos.map(({ file }) => file),
    );
    expect(existsSync(path.join(at.photos, slug, gone.file))).toBe(false);
    const [folder] = readdirSync(at.removed);
    expect(readdirSync(path.join(at.removed, folder!))).toEqual([gone.file]);
  });
});

describe('a new entry', () => {
  it('is written with its photos, first on Life, and reads back the same', async () => {
    wait('photo-a.jpg', 'photo-b.jpg');
    const saved = await saveDraft(draft(), null, at);
    expect(saved).toMatchObject({ ok: true });
    const back = readDraft('riders-day', at)!;
    const { photos, ...rest } = draft();
    expect(back).toMatchObject(rest);
    expect(back.photos.map(({ alt }) => alt)).toEqual(photos.map(({ alt }) => alt));
    expect(readdirSync(path.join(at.photos, 'riders-day'))).toEqual(['photo-a.jpg', 'photo-b.jpg']);
    expect(readdirSync(at.waiting)).toEqual([]);
    expect(listEntries(at).map(({ slug, order }) => [slug, order])[0]).toEqual(['riders-day', 1]);
    expect(listEntries(at)).toHaveLength(slugs.length + 1);
  });

  it('never replaces another one, and writes nothing when something is wrong', async () => {
    wait('photo-a.jpg');
    const taken = await saveDraft(draft({ slug: slugs[0]! }), null, at);
    expect(taken).toMatchObject({ ok: false, problems: { slug: expect.any(String) } });
    const missing = await saveDraft(draft(), null, at);
    expect(missing).toMatchObject({
      ok: false,
      problems: { photos: expect.stringContaining('photo-b') },
    });
    expect(readDraft('riders-day', at)).toBeNull();
    expect(existsSync(path.join(at.photos, 'riders-day'))).toBe(false);
  });

  it('refuses addresses and photo names that point somewhere else', async () => {
    expect(await saveDraft(draft({ slug: '../site' }), null, at)).toMatchObject({ ok: false });
    const photos = [{ file: '../../site.json', alt: 'x', src: '' }];
    expect(await saveDraft(draft({ photos, cover: '../../site.json' }), null, at)).toMatchObject({
      ok: false,
    });
    expect(readDraft('../site', at)).toBeNull();
  });
});

it('puts entries in another order', async () => {
  const order = [...listEntries(at).map(({ slug }) => slug)].reverse();
  await saveOrder(order, at);
  expect(listEntries(at).map(({ slug }) => slug)).toEqual(order);
});

it('takes an entry off the site and keeps a copy', async () => {
  const slug = listEntries(at)[0]!.slug;
  await removeEntry(slug, at);
  expect(listEntries(at).map(({ order }) => order)).toEqual(slugs.slice(1).map((_, i) => i + 1));
  expect(readDraft(slug, at)).toBeNull();
  expect(existsSync(path.join(at.photos, slug))).toBe(false);
  expect(readdirSync(path.join(at.removed, readdirSync(at.removed)[0]!))).toContain(`${slug}.mdx`);
});
