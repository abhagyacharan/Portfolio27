'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeftRight, ArrowRight, DoorOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/cn';
import { useRoomTrigger } from '@/room/stage/context';
import { isActive } from './nav-active';
import { ThemeToggle } from './ThemeToggle';

export type NavLink = {
  href: string;
  label: string;
  /** Extra path prefixes the link also counts as active on (Work covers /room and /projects). */
  also?: string[];
};

const ROOM_BUTTON =
  'room-art border-line text-ink hover:border-line hover:text-ink focus-visible:text-ink';

type SiteHeaderProps = {
  name: { accent: string; rest: string };
  /** The brand text (initials), followed by a signal full stop. */
  short: string;
  links: NavLink[];
  /** The link into the room, on every page. */
  room: NavLink;
  /** Accessible names of the theme switch, from pages.json. */
  themeLabels: { toDark: string; toLight: string };
  /** The brand's screen-reader suffix ("back to top"), from pages.json. */
  menuLabels: { homeSuffix: string };
  /** Accessible name of the page nav, from pages.json. */
  navLabel: string;
  /** Turn off the active link (the 404 page). */
  showActive?: boolean;
};

/**
 * The brand: the initials with a signal full stop, `ABC.`. It takes you to the top of the page you
 * are on, scrolling smoothly (or jumping, with reduced motion), instead of leaving the page.
 */
function Brand({
  name,
  short,
  homeSuffix,
}: {
  name: SiteHeaderProps['name'];
  short: string;
  homeSuffix: string;
}) {
  const pathname = usePathname();
  const toTop = (event: React.MouseEvent<HTMLAnchorElement>) => {
    // Let modified clicks (new tab, new window) behave like a normal link.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  };
  return (
    <Link
      href={pathname}
      className="inline-flex min-h-11 min-w-11 items-center text-[19px] font-extrabold tracking-[-0.03em] text-ink no-underline"
      onClick={toTop}
    >
      {short}
      <span aria-hidden="true" className="text-signal">
        .
      </span>
      <span className="sr-only">{`, ${name.accent} ${name.rest}, ${homeSuffix}`}</span>
    </Link>
  );
}

/**
 * The slide of the active pill: where the active link sits inside the nav. `null` when no link is
 * active. `animate` is off for the first measurement so the pill doesn't fly in on first paint.
 */
type PillBox = { x: number; w: number } | null;

/**
 * The top bar on the frame's top row: brand left, page links centre, the room link and the theme
 * switch right, with a dashed rule under it and a 2px signal line that fills as the page scrolls.
 * It lives in the shared layout, so it is the same element on every page. An ink pill behind the
 * links slides to the active one. Phones have no menu: one button names the other page (Life on
 * Work, Work on Life), then the room as a door icon and the theme switch.
 */
export function SiteHeader({
  name,
  short,
  links,
  room,
  themeLabels,
  menuLabels,
  navLabel,
  showActive = true,
}: SiteHeaderProps) {
  const pathname = usePathname();
  const current = (link: NavLink) => showActive && isActive(pathname, link);
  // Phones: the page you are not on (Life everywhere under Work, Work on Life).
  const other = links.find((link) => !isActive(pathname, link)) ?? links[0];
  // The room opens in place, zooming out of the button that opened it.
  const openRoom = useRoomTrigger();

  const navRef = useRef<HTMLElement>(null);
  const [pill, setPill] = useState<PillBox>(null);
  const [animate, setAnimate] = useState(false);

  // Measure the active link and move the pill to it: on every navigation, on resize and when the
  // web font finishes loading (link widths change). The first measurement is not animated.
  useLayoutEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const measure = () => {
      const active = nav.querySelector<HTMLElement>('a[aria-current="page"]');
      setPill(active ? { x: active.offsetLeft, w: active.offsetWidth } : null);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(nav);
    void document.fonts?.ready.then(measure);
    return () => observer.disconnect();
  }, [pathname, showActive]);

  // Turn the slide on after the first paint.
  useEffect(() => {
    const id = requestAnimationFrame(() => setAnimate(true));
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <header className="rule-bleed-b sticky top-0 z-20 bleed">
      {/* The header covers the frame's fixed side rules, so its row draws them again. */}
      <div className="relative grid h-15 grid-cols-[1fr_auto] items-center gap-3 rule-x pr-2 pl-6 desk:h-16 desk:grid-cols-[1fr_auto_1fr] desk:gap-6 desk:px-10">
        <Brand name={name} short={short} homeSuffix={menuLabels.homeSuffix} />

        <nav
          ref={navRef}
          aria-label={navLabel}
          className="relative hidden items-center gap-2 desk:flex"
        >
          <span
            aria-hidden="true"
            data-nav-pill=""
            className={cn(
              'pointer-events-none absolute top-1/2 left-0 h-[38px] bg-ink',
              animate &&
                'transition-[transform,width,opacity] duration-[450ms] ease-out-soft motion-reduce:transition-none',
            )}
            style={{
              width: pill?.w ?? 0,
              transform: `translate(${pill?.x ?? 0}px, -50%)`,
              opacity: pill ? 1 : 0,
            }}
          />
          {links.map((link) => {
            const on = current(link);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={on ? 'page' : undefined}
                className={cn(
                  'relative inline-flex h-[38px] items-center px-[13px] text-[15px] no-underline transition-colors duration-200 ease-out-soft',
                  on ? cn('text-bg', !pill && 'bg-ink') : 'text-ink hover:bg-surface-alt',
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center justify-end gap-2">
          {other ? (
            // One fixed width for both labels, so the button never grows or shrinks; on each
            // switch the new label rises in and the arrows turn (no motion with reduced motion).
            <Button
              asChild
              variant="ghost"
              size="sm"
              className="w-[92px] justify-center gap-1.5 px-0 desk:hidden"
            >
              <Link href={other.href}>
                <ArrowLeftRight
                  key={`icon-${other.href}`}
                  aria-hidden="true"
                  strokeWidth={1.75}
                  className="animate-in duration-500 ease-out-soft spin-in-180 motion-reduce:animate-none"
                />
                <span
                  key={other.href}
                  className="inline-block w-[2.6em] animate-in duration-300 ease-out-soft fade-in slide-in-from-bottom-2 motion-reduce:animate-none"
                >
                  {other.label}
                </span>
              </Link>
            </Button>
          ) : null}
          {/* Desktop: the room as a labelled button. Phones: the same link as a door icon. */}
          <Button
            asChild
            variant="ghost"
            size="sm"
            className={cn(ROOM_BUTTON, 'hidden desk:inline-flex')}
          >
            <Link
              href={room.href}
              data-theme="dark"
              prefetch={false}
              data-room-trigger=""
              onClick={(event) => openRoom(event)}
            >
              {room.label}
              <ArrowRight aria-hidden="true" data-arrow="" />
            </Link>
          </Button>
          <Button
            asChild
            variant="ghost"
            size="icon"
            className={cn(ROOM_BUTTON, 'size-10 desk:hidden pointer-coarse:size-11')}
          >
            <Link
              href={room.href}
              data-theme="dark"
              prefetch={false}
              data-room-trigger=""
              aria-label={room.label}
              onClick={(event) => openRoom(event)}
            >
              <DoorOpen aria-hidden="true" strokeWidth={1.75} />
            </Link>
          </Button>
          <ThemeToggle labels={themeLabels} />
        </div>
      </div>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-[calc(50%-50vw)] h-0.5 w-screen progress-line bg-signal"
      />
    </header>
  );
}
