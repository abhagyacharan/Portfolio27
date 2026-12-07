import 'server-only';
import { parseSiteUrl } from '@/lib/site-url';

/** The public site origin from SITE_URL (not a secret). Read at request time where it matters. */
export function siteUrl(): string {
  return parseSiteUrl(process.env.SITE_URL);
}
