/** False for placeholder hrefs ("" or "#") that content uses before the real link exists. */
export function isLiveHref(href: string | undefined | null): href is string {
  return typeof href === 'string' && href.trim() !== '' && href.trim() !== '#';
}
