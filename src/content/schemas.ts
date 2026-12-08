import 'server-only';
import { z } from 'zod';

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'expected a date like 2026-12-07');

export const siteSchema = z.object({
  name: z.object({ accent: z.string().min(1), rest: z.string().min(1) }),
  role: z.string().min(1),
  location: z.string().min(1),
  about: z.string().min(1),
  links: z.object({
    github: z.string().min(1),
    linkedin: z.string().min(1),
    x: z.string().min(1),
    email: z.string().regex(/^mailto:\S+@\S+$/, 'must be a mailto: link'),
  }),
  resume: z.string().min(1),
  work: z.array(
    z.object({
      role: z.string().min(1),
      org: z.string().min(1),
      start: z.string().min(1),
      end: z.string().min(1).optional(),
      summary: z.string().min(1),
    }),
  ),
  education: z.array(
    z.object({
      degree: z.string().min(1),
      school: z.string().min(1),
      place: z.string().min(1),
      start: z.string().min(1),
      end: z.string().min(1),
    }),
  ),
});

export const nowFrontmatterSchema = z.object({
  updated: isoDate,
  status: z.string().min(1),
});

export const aboutFrontmatterSchema = z.object({
  title: z.string().min(1),
});

export const musicEntrySchema = z.object({
  title: z.string().min(1),
  artist: z.string().min(1),
  kind: z.enum(['album', 'playlist', 'track']),
  // A file in public/ (next/image has no remote hosts configured).
  cover: z
    .string()
    .regex(/^\/[^/]/, 'must be a path in public/ starting with "/"')
    .optional(),
  link: z.string().min(1).optional(),
});

export const musicSchema = z.object({
  onRepeat: z.array(musicEntrySchema),
});

export const projectFrontmatterSchema = z.object({
  title: z.string().min(1),
  oneLiner: z.string().min(1),
  year: z.number().int(),
  stack: z.array(z.string().min(1)),
  links: z.object({
    github: z.string().min(1).optional(),
    live: z.string().min(1).optional(),
  }),
  featured: z.boolean().default(false),
  order: z.number().int(),
  placeholder: z.boolean().default(false),
  /** Cover image in public/projects/<slug>/. */
  cover: z
    .string()
    .regex(/^\/projects\/[^/]+\/[^/]+$/, 'must be a path like /projects/<slug>/cover.svg')
    .default('/projects/placeholder/cover.svg'),
});

/** An image in public/rides/<slug>/ with its alt text. */
const rideImageSchema = z.object({
  src: z.string().regex(/^\/rides\/[^/]+\/[^/]+$/, 'must be a path like /rides/<slug>/cover.svg'),
  alt: z.string().min(1),
});

export const rideFrontmatterSchema = z.object({
  title: z.string().min(1),
  date: isoDate,
  from: z.string().min(1),
  to: z.string().min(1),
  places: z.array(z.string().min(1)),
  distanceKm: z.number().positive(),
  /** Riding time in minutes. */
  duration: z.number().int().positive(),
  /** When missing, the loader computes it from distance and duration. */
  avgSpeedKmh: z.number().positive().optional(),
  bike: z.string().min(1).default('Triumph Speed 400'),
  cover: rideImageSchema,
  photos: z.array(rideImageSchema).default([]),
  placeholder: z.boolean().default(false),
});

/** A heading where one word renders as the light word: before + <em>accent</em> + after. */
const accentTitleSchema = z.object({
  before: z.string().default(''),
  accent: z.string().min(1),
  after: z.string().default(''),
});

const text = z.string().min(1);
const link = z.object({ label: text, href: text });

/** Shared fields for a page header: `name` is the metadata title, `intro` doubles as description. */
const pageHeaderSchema = z.object({
  name: text,
  title: accentTitleSchema,
  intro: text,
});

/** Copy for one clickable object in the room. */
const roomObjectCopySchema = z.object({
  /** The section it opens ("Projects"); hotspot label and panel heading. */
  label: text,
  /** The physical thing, lower case ("the desk"); used in backlinks and hints. */
  thing: text,
  /** Small line under the panel heading ("The desk"). */
  where: text,
  /** The page the panel's "See all" link goes to. */
  href: text,
});

/** Copy for the live room's overlay: hotspots, hint, panels, fallback. */
const roomUiSchema = z.object({
  /** Accessible name of the room region. */
  label: text,
  /** Keys are the object ids in src/lib/room/ids.ts. */
  objects: z.object({
    shelf: roomObjectCopySchema,
    records: roomObjectCopySchema,
    bike: roomObjectCopySchema,
    desk: roomObjectCopySchema,
    corkboard: roomObjectCopySchema,
  }),
  /** Accessible name of a hotspot button; `{label}` is the object's label. */
  hotspotLabel: text.regex(/\{label\}/, 'must contain {label}'),
  hint: text,
  seeAll: text,
  /** Subpage link back to the room; `{thing}` is the object's physical name. */
  backlink: text.regex(/\{thing\}/, 'must contain {thing}'),
  close: text,
  /** Shown over the still when the browser can't run the 3D room. */
  fallbackNote: text,
  /** The room's corner clock; `{time}` is the time in Hyderabad ("6:42 pm"). */
  clock: text.regex(/\{time\}/, 'must contain {time}'),
  /** The light toggle in the room's corner. */
  light: z.object({
    /** Visible label; `{look}` is the current look's name ("Light: Auto"). */
    button: text.regex(/\{look\}/, 'must contain {look}'),
    /** Accessible name: `{current}` is the visible label, `{next}` the look a click switches to. */
    action: text
      .regex(/\{current\}/, 'must contain {current}')
      .regex(/\{next\}/, 'must contain {next}'),
    /** Following the clock. */
    auto: text,
    morning: text,
    day: text,
    evening: text,
    night: text,
  }),
});

/** A content template that must contain each of `keys` as a `{key}` placeholder. */
const template = (...keys: string[]) =>
  keys.reduce(
    (schema, key) => schema.regex(new RegExp(`\\{${key}\\}`), `must contain {${key}}`),
    text,
  );

/** Copy for the room terminal (src/room/terminal): labels, help, messages, fallbacks. */
export const terminalSchema = z.object({
  /** The launcher button's text and accessible name. */
  button: text,
  /** The dialog's accessible name. */
  title: text,
  /** The dialog's description for screen readers (how to use it). */
  description: text,
  /** Shown under the title: "try: ls · open projects · now · help". */
  hint: text,
  prompt: text,
  /** Accessible name of the command input. */
  inputLabel: text,
  /** Accessible name of the close button. */
  close: text,
  /** What `ls` lists and `open` opens, in order. `name` is lower case, no slash. */
  sections: z
    .array(z.object({ name: text.regex(/^[a-z0-9-]+$/, 'lower case, no slash'), href: text }))
    .min(1),
  /** `whoami` lines; `{name}`, `{role}` and `{location}` come from content/site.json. */
  whoami: z.array(text).min(1),
  /** `help` output, one line per command. */
  help: z.array(z.object({ usage: text, text })).min(1),
  messages: z.object({
    unknown: template('command'),
    suggest: template('suggestion'),
    notFound: template('name'),
    openUsage: text,
    catUsage: text,
    opening: template('name'),
    play: template('title', 'artist'),
    noProjects: text,
  }),
  /** Printed while a source has no data (git log, stats: until phase 4). */
  fallbacks: z.object({
    gitLog: z.array(text).min(1),
    stats: z.array(text).min(1),
    play: z.array(text).min(1),
    contact: z.array(text).min(1),
  }),
});

export const pagesSchema = z.object({
  home: z.object({
    statusPrefix: text,
    roomLink: text,
    roomPrompt: text,
    roomBack: text,
    sections: z.object({
      about: text,
      work: text,
      projects: text,
      offTheClock: text,
      education: text,
      seeAllProjects: text,
      seeAllMoves: text,
      seeAllMusic: text,
      seeAllNow: text,
    }),
    offTheClock: z.array(z.object({ label: text, hint: text, href: text })).length(4),
  }),
  projects: pageHeaderSchema.extend({ placeholderLabel: text }),
  moves: pageHeaderSchema.extend({
    empty: z.object({
      status: text,
      heading: text,
      body: text,
      cta: link.optional(),
      totals: z.array(text),
      unit: text,
      noData: text,
      period: text,
    }),
    rides: z.object({
      heading: text,
      km: text,
      min: text,
      hr: text,
      count: text,
      back: text,
      avgSpeed: text,
      riddenOn: text,
      places: text,
      photos: text,
      from: text,
      to: text,
      stravaHeading: text,
      placeholderLabel: text,
      empty: text,
    }),
  }),
  music: pageHeaderSchema.extend({ gridHeading: text }),
  now: pageHeaderSchema.extend({
    updatedLabel: text,
    footnote: z
      .object({
        before: z.string().default(''),
        link: text,
        href: text,
        after: z.string().default(''),
      })
      .optional(),
  }),
  about: pageHeaderSchema.extend({ pathHeading: text, resumeLabel: text, emailLabel: text }),
  notFound: pageHeaderSchema.extend({ homeLabel: text, projectsLabel: text }),
  room: pageHeaderSchema.extend({ imageAlt: text }),
  roomUi: roomUiSchema,
  /** Words around live data (phase 4). `{…}` are filled in by the components. */
  live: z.object({
    github: z.object({ heading: text, view: text }),
    strava: z.object({
      thisYear: text,
      allTime: text,
      latest: text,
      recent: text,
      credit: text,
      types: z.object({ run: text, ride: text, walk: text }),
      /** "{distance} {type} · {time}", e.g. "5.2 km run · yesterday". */
      activity: text,
      /** Accessible name of a route drawing: "{distance} {type}". */
      routeLabel: text,
      /** The tag on the bike in the room: "{distance} this year". */
      bikeTag: text,
      /** One `stats` line in the terminal per type: "{type}  {year} km this year · {all} km all time". */
      stats: text,
    }),
    music: z.object({ nowPlaying: text, lastPlayed: text, listen: text }),
  }),
  /** Labels used across the site chrome and shared components. */
  ui: z.object({
    skipLink: text,
    titleRole: text,
    menu: z.object({ open: text, close: text, description: text, homeSuffix: text }),
    /** Accessible names of the header's page nav and the footer's links. */
    nav: z.object({ main: text, elsewhere: text }),
    links: z.object({
      contact: text,
      github: text,
      linkedin: text,
      x: text,
      email: text,
      resume: text,
    }),
    sections: z.object({
      about: text,
      work: text,
      projects: text,
      offTheClock: text,
      education: text,
      seeAll: text,
    }),
    project: z.object({
      back: text,
      live: text,
      github: text,
      screenshotSoon: text,
      next: text,
      /** Names of the facts in the project's meta cell. */
      year: text,
      stack: text,
      links: text,
      /** Accessible name of the "next project" row's nav. */
      more: text,
    }),
  }),
});

export type Site = z.infer<typeof siteSchema>;
export type Pages = z.infer<typeof pagesSchema>;
export type RoomUi = z.infer<typeof roomUiSchema>;
export type TerminalCopy = z.infer<typeof terminalSchema>;
export type AccentTitle = z.infer<typeof accentTitleSchema>;
export type MusicEntry = z.infer<typeof musicEntrySchema>;
export type Music = z.infer<typeof musicSchema>;
export type Now = z.infer<typeof nowFrontmatterSchema> & { source: string };
export type About = z.infer<typeof aboutFrontmatterSchema> & { source: string };
export type Project = z.infer<typeof projectFrontmatterSchema> & {
  slug: string;
  source: string;
};
export type Ride = z.infer<typeof rideFrontmatterSchema> & {
  slug: string;
  /** The given average speed, or distance over duration, one decimal. */
  avgSpeedKmh: number;
  source: string;
};
