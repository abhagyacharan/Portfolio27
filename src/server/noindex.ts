import 'server-only';

/** Staging switch: NOINDEX=1 keeps search engines out (robots.txt, X-Robots-Tag, meta robots). */
export function noindex(): boolean {
  return process.env.NOINDEX === '1';
}
