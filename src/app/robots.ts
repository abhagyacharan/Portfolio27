import type { MetadataRoute } from 'next';
import { noindex } from '@/server/noindex';
import { siteUrl } from '@/server/site-url';

// Rendered per request so SITE_URL comes from the running container, not the build.
export const dynamic = 'force-dynamic';

export default function robots(): MetadataRoute.Robots {
  // Staging (NOINDEX=1): ask every crawler to stay out.
  if (noindex()) return { rules: { userAgent: '*', disallow: '/' } };
  return {
    rules: { userAgent: '*', allow: '/', disallow: '/api/' },
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
