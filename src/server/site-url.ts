import 'server-only';
import { getSite } from '@/content';
import { parseSiteUrl } from '@/lib/site-url';

/**
 * The public site origin from SITE_URL (not a secret). The Docker build does not get SITE_URL, and
 * project and trip pages are made there, so a production build falls back to the real address in
 * content/site.json: with localhost their share images could not be loaded by anyone.
 */
export function siteUrl(): string {
  const live = process.env.NODE_ENV === 'production' ? getSite().url : undefined;
  return parseSiteUrl(process.env.SITE_URL, live);
}
