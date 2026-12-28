const FALLBACK = 'http://localhost:3000';

/** The site's origin from a raw SITE_URL value; `fallback` (the local dev URL) when it is unset or blank. */
export function parseSiteUrl(raw: string | undefined, fallback = FALLBACK): string {
  const value = raw?.trim() || fallback;
  try {
    return new URL(value).origin;
  } catch {
    throw new Error(`SITE_URL is not a valid URL: "${value}" (expected e.g. https://example.com)`);
  }
}
