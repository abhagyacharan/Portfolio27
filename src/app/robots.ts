import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  // SITE_URL is public (not a secret).
  const base = (process.env.SITE_URL ?? 'http://localhost:3000').replace(/\/$/, '');
  return {
    rules: { userAgent: '*', allow: '/', disallow: '/api/' },
    sitemap: `${base}/sitemap.xml`,
  };
}
