'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/cn';
import { isActive } from '@/lib/nav-active';
import { ThemeToggle } from './ThemeToggle';

export type NavLink = {
  href: string;
  label: string;
  /** Its own colour, for when it is the page you are on or point at. */
  tone: string;
  /** Extra path prefixes the link also counts as active on (Work covers /projects). */
  also?: string[];
};

type SiteHeaderProps = {
  name: { accent: string; rest: string };
  /** The initials. */
  short: string;
  links: NavLink[];
  themeLabels: { toDark: string; toLight: string };
  /** The brand's screen-reader suffix ("home"). */
  homeSuffix: string;
  /** Accessible name of the page nav. */
  navLabel: string;
  /** Turn off the active link (the 404 page). */
  showActive?: boolean;
};

/**
 * The initials: the way to the top of the page you are on, Work or Life, and from a page inside one of
 * them back to it. On Work they take over from the letters that leave
 * the name one by one (src/components/parts/LooseParts.tsx), so `data-on-name` keeps each out of the
 * header until it has arrived. Everywhere else they just sit here.
 */
function Mark({ name, short, homeSuffix }: Pick<SiteHeaderProps, 'name' | 'short' | 'homeSuffix'>) {
  const pathname = usePathname();
  const home = pathname === '/';
  const page = isActive(pathname, { href: '/life' }) ? '/life' : '/';
  const toTop = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (pathname !== page) return;
    // Modified clicks (new tab, new window) behave like a normal link.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' });
  };
  return (
    <Link
      href={page}
      onClick={toTop}
      data-on-name={home ? '' : undefined}
      aria-label={`${short}, ${name.accent} ${name.rest}, ${homeSuffix}`}
      className="-m-2 flex p-2 text-[30px] leading-[0.88] font-[650] tracking-[-0.055em] text-ink no-underline"
    >
      {[...short].map((letter, index) => (
        <span key={index} data-mark="" className="block">
          {letter}
        </span>
      ))}
    </Link>
  );
}

/** The top of every page: the initials, the two pages, and light or dark. */
export function SiteHeader({
  name,
  short,
  links,
  themeLabels,
  homeSuffix,
  navLabel,
  showActive = true,
}: SiteHeaderProps) {
  const pathname = usePathname();
  return (
    <header className="fixed inset-x-0 top-0 z-30 flex h-(--header) items-center justify-between bg-bg wrap">
      <Mark name={name} short={short} homeSuffix={homeSuffix} />
      <div className="flex items-center gap-1 desk:gap-3">
        <nav aria-label={navLabel} className="flex">
          {links.map((link) => {
            const on = showActive && isActive(pathname, link);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={on ? 'page' : undefined}
                className={cn(
                  'flex h-11 items-center px-3 text-[17px] font-semibold tracking-[-0.02em] no-underline transition-colors duration-200',
                  link.tone,
                  on ? 'text-(--tone)' : 'text-muted hover:text-(--tone)',
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
        <ThemeToggle labels={themeLabels} />
      </div>
    </header>
  );
}
