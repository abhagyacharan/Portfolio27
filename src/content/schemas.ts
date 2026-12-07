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
  }),
  resume: z.string().min(1),
  email: z.string().min(1).optional(),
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
  cover: z.string().min(1).optional(),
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
});

export type Site = z.infer<typeof siteSchema>;
export type MusicEntry = z.infer<typeof musicEntrySchema>;
export type Music = z.infer<typeof musicSchema>;
export type Now = z.infer<typeof nowFrontmatterSchema> & { source: string };
export type About = z.infer<typeof aboutFrontmatterSchema> & { source: string };
export type Project = z.infer<typeof projectFrontmatterSchema> & {
  slug: string;
  source: string;
};
