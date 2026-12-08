import type { MetadataRoute } from 'next';
import { getProjects, getRides } from '@/content';
import { siteUrl } from '@/server/site-url';

// Rendered per request so SITE_URL comes from the running container, not the build.
export const dynamic = 'force-dynamic';

const PAGES = ['/', '/projects', '/moves', '/music', '/now', '/room'];

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  // Placeholder projects are left out: they are not real pages yet.
  const projects = getProjects()
    .filter((project) => !project.placeholder)
    .map((project) => `/projects/${project.slug}`);
  // Sample rides are labelled on the pages but kept out of machine lists too.
  const rides = getRides()
    .filter((ride) => !ride.placeholder)
    .map((ride) => `/moves/${ride.slug}`);
  return [...PAGES, ...projects, ...rides].map((path) => ({
    url: `${base}${path === '/' ? '' : path}`,
  }));
}
