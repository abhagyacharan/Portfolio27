import type { MetadataRoute } from 'next';
import { getProjects } from '@/content';
import { siteUrl } from '@/server/site-url';

// Rendered per request so SITE_URL comes from the running container, not the build.
export const dynamic = 'force-dynamic';

const PAGES = ['/', '/projects', '/moves', '/music', '/now', '/about', '/room'];

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  // Placeholder projects are left out: they are not real pages yet.
  const projects = getProjects()
    .filter((project) => !project.placeholder)
    .map((project) => `/projects/${project.slug}`);
  return [...PAGES, ...projects].map((path) => ({ url: `${base}${path === '/' ? '' : path}` }));
}
