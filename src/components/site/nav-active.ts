/** The bits of a nav link that decide when it is active. */
type ActiveLink = { href: string; also?: string[] };

function onPath(pathname: string, prefix: string): boolean {
  if (prefix === '/') return pathname === '/';
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

/** Whether a nav link is the current page: its own path, or one of its extra prefixes. */
export function isActive(pathname: string, link: ActiveLink): boolean {
  return [link.href, ...(link.also ?? [])].some((prefix) => onPath(pathname, prefix));
}
