import 'server-only';
import { z } from 'zod';

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'expected a date like 2026-12-07');

export const siteSchema = z.object({
  name: z.object({ accent: z.string().min(1), rest: z.string().min(1) }),
  /** The brand in the header: initials, followed by a signal full stop. */
  short: z.string().min(1),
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
  /** The tech stack, in groups ("Frontend": React, Next.js…): under About and on /projects. */
  stack: z
    .array(z.object({ group: z.string().min(1), items: z.array(z.string().min(1)).min(1) }))
    .default([]),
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
  /** Cover image in public/projects/<slug>/: the picture that follows the cursor over the list
   *  (a screenshot of the project's home screen works well). */
  cover: z
    .string()
    .regex(/^\/projects\/[^/]+\/[^/]+$/, 'must be a path like /projects/<slug>/cover.svg')
    .default('/projects/placeholder/cover.svg'),
  /** The screenshots on the project's page, in one row that scrolls sideways (wide and tall shots
   *  mix; all show at the same height). None yet: the page shows "coming soon". */
  screenshots: z
    .array(
      z.object({
        src: z
          .string()
          .regex(/^\/projects\/[^/]+\/[^/]+$/, 'must be a path like /projects/<slug>/shot-1.jpg'),
        alt: z.string().min(1),
      }),
    )
    .default([]),
});

/** An image in public/rides/<slug>/ with its alt text. */
const rideImageSchema = z.object({
  src: z.string().regex(/^\/rides\/[^/]+\/[^/]+$/, 'must be a path like /rides/<slug>/cover.svg'),
  alt: z.string().min(1),
});

/** What every entry on Out and about has, whatever kind it is. */
const outingBase = {
  title: z.string().min(1),
  /** The day it happened (a trip: the first day). */
  date: isoDate,
  places: z.array(z.string().min(1)).default([]),
  cover: rideImageSchema,
  photos: z.array(rideImageSchema).default([]),
  placeholder: z.boolean().default(false),
  /** Optional position on Life, 1 first. Entries without one follow, newest first. */
  order: z.number().int().positive().optional(),
};

/** A motorcycle ride: the route and its numbers. */
const rideSchema = z.object({
  kind: z.literal('ride'),
  ...outingBase,
  from: z.string().min(1),
  to: z.string().min(1),
  distanceKm: z.number().positive(),
  /** Riding time in minutes, if known. */
  duration: z.number().int().positive().optional(),
  /** When missing, the loader computes it from distance and duration (none without a duration). */
  avgSpeedKmh: z.number().positive().optional(),
  bike: z.string().min(1).default('Triumph Speed 400'),
});

/**
 * Anything else away from the keyboard: a trip, or an outing (a game of badminton, a gig). It has a
 * place and an optional last day instead of ride numbers.
 */
const tripSchema = z.object({
  kind: z.enum(['trip', 'outing']),
  ...outingBase,
  /** Where it was: "Chikmagalur, Karnataka". */
  where: z.string().min(1),
  /** The last day of a trip that ran over several days. */
  endDate: isoDate.optional(),
});

/** An entry in content/rides/: `kind` is ride (the default, for older files), trip or outing. */
export const rideFrontmatterSchema = z.preprocess(
  (data) =>
    data && typeof data === 'object' && !('kind' in data) ? { ...data, kind: 'ride' } : data,
  z.discriminatedUnion('kind', [rideSchema, tripSchema]),
);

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
  /** The quiet line at the bottom of the room, telling visitors the objects open things. */
  hint: text,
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
  seeAll: text,
  /** Subpage link back to the room; `{thing}` is the object's physical name. */
  backlink: text.regex(/\{thing\}/, 'must contain {thing}'),
  close: text,
  /** Shown over the still when the browser can't run the 3D room. */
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

export const pagesSchema = z.object({
  home: z.object({
    roomLink: text,
    roomBack: text,
    timeline: z.object({ next: text, present: text }),
  }),
  projects: z.object({ placeholderLabel: text }),
  moves: z.object({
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
      to: text,
      /** Names of the three stats on a ride page (units go in the values). */
      distance: text,
      time: text,
      averageSpeed: text,
      speedUnit: text,
      /** A ride page's description: "{from} to {to}, {distance} {km} on the {bike}." */
      metaDescription: text,
      stravaHeading: text,
      empty: text,
      /** The kind's name, shown on each entry. */
      kinds: z.object({ ride: text, trip: text, outing: text }).default({
        ride: 'Ride',
        trip: 'Trip',
        outing: 'Outing',
      }),
      /** A trip or outing page's stats and header. */
      where: text.default('Where'),
      when: text.default('When'),
      days: text.default('Days'),
      dayUnit: text.default('day'),
      daysUnit: text.default('days'),
      /** A trip page's description: "{where}, {when}." */
      tripMetaDescription: text.default('{where}, {when}.'),
      /** The photo viewer: "Open photo: {alt}", "{n} of {total}". */
      photoOpen: text.default('Open photo: {alt}'),
      photoPrevious: text.default('Previous photo'),
      photoNext: text.default('Next photo'),
      photoClose: text.default('Close photos'),
      photoCount: text.default('{n} of {total}'),
      photoMore: text.default('+{n} more'),
    }),
  }),
  music: z.object({
    gridHeading: text,
    /** The phone button under the first four albums, closed and open. */
    showMore: text.default('Show more'),
    showLess: text.default('Show less'),
  }),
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
  /** Work (`/`): section headings, the belief paragraph and the Currently rows. */
  work: z.object({
    name: text,
    /** Things I've built and What I believe are set large with a light word, like page titles. */
    sections: z.object({
      projects: accentTitleSchema,
      path: text,
      stack: text,
      belief: accentTitleSchema,
      currently: text,
    }),
    belief: text,
    currently: z.array(z.object({ label: text, text })).min(1),
  }),
  /** Life (`/life`): header, section headings, lead lines and the Off the clock rows. */
  life: pageHeaderSchema.extend({
    sections: z.object({ rides: text, strava: text, music: text, clock: text }),
    ridesLead: text,
    stravaLead: text,
    /** Show the Strava section on Life. Off by default; set true once the sync is set up. */
    showStrava: z.boolean().default(false),
    musicLead: text,
    hobbies: z.array(z.object({ name: text, line: text })).min(1),
  }),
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
    theme: z.object({ toDark: text, toLight: text }),
    footer: z.object({
      line: text,
      /** "Hello" in other languages, shown one after another before the line (in this order). */
      greetings: z.array(z.object({ text, lang: z.string().min(2) })),
      top: text,
      /** The footer's page links: the nav's accessible name, then each label. */
      pages: z.object({ label: text, work: text, life: text }),
      /** The bottom line: "Designed and built by {name}" (the © year follows it). */
      credit: text.default('Designed and built by {name}'),
    }),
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
    project: z.object({
      back: text,
      live: text,
      github: text,
      /** The screenshot row's accessible name and its two buttons. */
      screenshots: text.default('Screenshots'),
      previousShot: text.default('Previous screenshots'),
      nextShot: text.default('Next screenshots'),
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
export type WorkCopy = Pages['work'];
export type LifeCopy = Pages['life'];
export type RoomUi = z.infer<typeof roomUiSchema>;
export type AccentTitle = z.infer<typeof accentTitleSchema>;
export type MusicEntry = z.infer<typeof musicEntrySchema>;
export type Music = z.infer<typeof musicSchema>;
export type Now = z.infer<typeof nowFrontmatterSchema> & { source: string };
export type About = z.infer<typeof aboutFrontmatterSchema> & { source: string };
export type Project = Omit<z.infer<typeof projectFrontmatterSchema>, 'screenshots'> & {
  /** As in the file, plus each image's size in pixels (read by the loader). */
  screenshots: { src: string; alt: string; width: number; height: number }[];
  slug: string;
  source: string;
};
export type Ride = z.infer<typeof rideSchema> & {
  slug: string;
  /** The given average speed, or distance over duration, one decimal; none without either. */
  avgSpeedKmh?: number;
  source: string;
};
export type Trip = z.infer<typeof tripSchema> & { slug: string; source: string };
/** One entry on Out and about: a ride, a trip or an outing. */
export type Outing = Ride | Trip;
