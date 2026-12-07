import type { MetadataRoute } from 'next';
import { getProjects } from '@/content';

const PAGES = ['/', '/projects', '/moves', '/music', '/now', '/about', '/room'];

export default function sitemap(): MetadataRoute.Sitemap {
  // SITE_URL is public (not a secret); it is read at build time for the static sitemap.
  const base = (process.env.SITE_URL ?? 'http://localhost:3000').replace(/\/$/, '');
  // Placeholder projects are left out: they are not real pages yet.
  const projects = getProjects()
    .filter((project) => !project.placeholder)
    .map((project) => `/projects/${project.slug}`);
  return [...PAGES, ...projects].map((path) => ({ url: `${base}${path === '/' ? '' : path}` }));
}
