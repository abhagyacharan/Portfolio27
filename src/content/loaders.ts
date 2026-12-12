import 'server-only';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import type { ZodType } from 'zod';
import { imageSize } from '@/lib/image-size';
import { isLiveHref } from '@/lib/links';
import { avgSpeedKmh } from '@/lib/rides/stats';
import {
  aboutFrontmatterSchema,
  musicSchema,
  nowFrontmatterSchema,
  pagesSchema,
  projectFrontmatterSchema,
  rideFrontmatterSchema,
  siteSchema,
  type About,
  type AccentTitle,
  type MusicEntry,
  type Now,
  type Pages,
  type Project,
  type Outing,
  type Ride,
  type Trip,
  type Site,
} from './schemas';
import { terminalSchema, type TerminalCopy } from './terminal-schema';

export type {
  About,
  AccentTitle,
  MusicEntry,
  Now,
  Outing,
  Pages,
  Project,
  Ride,
  Site,
  TerminalCopy,
  Trip,
};

export function defaultRoot(): string {
  return path.join(process.cwd(), 'content');
}

function validate<T>(schema: ZodType<T>, data: unknown, file: string): T {
  const result = schema.safeParse(data);
  if (result.success) return result.data;
  const problems = result.error.issues
    .map((issue) => `${issue.path.length > 0 ? issue.path.join('.') : '(root)'}: ${issue.message}`)
    .join('; ');
  throw new Error(`Invalid content in ${file}: ${problems}`);
}

// gray-matter turns unquoted YAML dates into Date objects at UTC midnight.
function normaliseDates(data: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(data)) {
    out[key] = value instanceof Date ? value.toISOString().slice(0, 10) : value;
  }
  return out;
}

function readText(file: string): string {
  try {
    return readFileSync(file, 'utf8');
  } catch {
    throw new Error(`Cannot read content file ${file}`);
  }
}

function readMdx(file: string): { data: Record<string, unknown>; source: string } {
  const raw = readText(file);
  let parsed: matter.GrayMatterFile<string>;
  try {
    // Empty options object bypasses gray-matter's string cache.
    parsed = matter(raw, {});
  } catch (error) {
    throw new Error(
      `Invalid frontmatter in ${file}: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
  return { data: normaliseDates(parsed.data), source: parsed.content.trim() };
}

function readJson(file: string): unknown {
  try {
    return JSON.parse(readText(file));
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new Error(`Invalid JSON in ${file}: ${error.message}`);
    }
    throw error;
  }
}

export function loadSite(root: string): Site {
  const file = path.join(root, 'site.json');
  return validate(siteSchema, readJson(file), file);
}

export function loadPages(root: string): Pages {
  const file = path.join(root, 'pages.json');
  return validate(pagesSchema, readJson(file), file);
}

export function loadNow(root: string): Now {
  const file = path.join(root, 'now.mdx');
  const { data, source } = readMdx(file);
  return { ...validate(nowFrontmatterSchema, data, file), source };
}

export function loadAbout(root: string): About {
  const file = path.join(root, 'about.mdx');
  const { data, source } = readMdx(file);
  return { ...validate(aboutFrontmatterSchema, data, file), source };
}

export function loadMusic(root: string): MusicEntry[] {
  const file = path.join(root, 'music.json');
  return validate(musicSchema, readJson(file), file).onRepeat;
}

/** A public/ image's size; 16:10 when the file is missing or not a raster the reader knows. */
function shotSize(src: string): { width: number; height: number } {
  const file = path.join(process.cwd(), 'public', src);
  const size = existsSync(file) ? imageSize(readFileSync(file)) : null;
  return size ?? { width: 1600, height: 1000 };
}

export function loadProjects(root: string): Project[] {
  const dir = path.join(root, 'projects');
  const files = readdirSync(dir)
    .filter((name) => name.endsWith('.mdx'))
    .sort();
  return files
    .map((name) => {
      const file = path.join(dir, name);
      const { data, source } = readMdx(file);
      const project = validate(projectFrontmatterSchema, data, file);
      return {
        ...project,
        // Each screenshot's real size, so the row lays out before the images load.
        screenshots: project.screenshots.map((shot) => ({ ...shot, ...shotSize(shot.src) })),
        slug: name.replace(/\.mdx$/, ''),
        source,
      };
    })
    .sort((a, b) => a.order - b.order);
}

/** Everything in content/rides/ (rides, trips, outings), newest first. */
export function loadRides(root: string): Outing[] {
  const dir = path.join(root, 'rides');
  if (!existsSync(dir)) return [];
  return (
    readdirSync(dir)
      .filter((name) => name.endsWith('.mdx'))
      .sort()
      .map((name) => {
        const file = path.join(dir, name);
        const { data, source } = readMdx(file);
        const entry = validate(rideFrontmatterSchema, data, file);
        const slug = name.replace(/\.mdx$/, '');
        if (entry.kind !== 'ride') return { ...entry, slug, source } satisfies Trip;
        return {
          ...entry,
          avgSpeedKmh:
            entry.avgSpeedKmh ??
            (entry.duration ? avgSpeedKmh(entry.distanceKm, entry.duration) : undefined),
          slug,
          source,
        } satisfies Ride;
      })
      // `order` first (1, 2, 3...), then the rest newest first.
      .sort(
        (a, b) =>
          (a.order ?? Infinity) - (b.order ?? Infinity) ||
          b.date.localeCompare(a.date) ||
          a.slug.localeCompare(b.slug),
      )
  );
}

export function loadTerminalCopy(root: string): TerminalCopy {
  const file = path.join(root, 'terminal.json');
  return validate(terminalSchema, readJson(file), file);
}

// Cache per process in production. In dev, re-read so content edits show up.
const memo = new Map<string, unknown>();
function cached<T>(key: string, load: (root: string) => T): T {
  if (process.env.NODE_ENV !== 'production') return load(defaultRoot());
  if (!memo.has(key)) memo.set(key, load(defaultRoot()));
  return memo.get(key) as T;
}

export function getSite(): Site {
  return cached('site', loadSite);
}

export function getPages(): Pages {
  return cached('pages', loadPages);
}

export function getNow(): Now {
  return cached('now', loadNow);
}

export function getAbout(): About {
  return cached('about', loadAbout);
}

export function getMusic(): MusicEntry[] {
  return cached('music', loadMusic);
}

export function getTerminalCopy(): TerminalCopy {
  return cached('terminal', loadTerminalCopy);
}

/** Out and about entries (rides, trips, outings), newest first. */
export function getRides(): Outing[] {
  return cached('rides', loadRides);
}

export function getRide(slug: string): Outing | null {
  return getRides().find((ride) => ride.slug === slug) ?? null;
}

export function getProjects(): Project[] {
  return cached('projects', loadProjects);
}

export function getFeaturedProjects(): Project[] {
  return getProjects().filter((project) => project.featured);
}

export function getProject(slug: string): Project | null {
  return getProjects().find((project) => project.slug === slug) ?? null;
}

/** The resume link, or null while it is a placeholder or the file is not in public/ yet. */
export function getResumeHref(): string | null {
  const href = getSite().resume;
  if (!isLiveHref(href)) return null;
  if (href.startsWith('/') && !existsSync(path.join(process.cwd(), 'public', href))) return null;
  return href;
}
