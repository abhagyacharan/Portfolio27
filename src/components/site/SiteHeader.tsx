'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ArrowRight, Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { cn } from '@/lib/cn';

export type NavLink = { href: string; label: string };

type SiteHeaderProps = {
  name: { accent: string; rest: string };
  links: NavLink[];
  /** The link into the room; left out on home, where the room prompt replaces it. */
  room?: NavLink;
  /** Labels for the phone menu, from pages.json. */
  menuLabels: { open: string; close: string; description: string; homeSuffix: string };
  /** Accessible name of the page nav, from pages.json. */
  navLabel: string;
  /** Turn off the active link (the 404 page). */
  showActive?: boolean;
};

function isActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** The brand: the typeset first name with a signal full stop, `Aela.`, linking home. */
function Brand({
  name,
  homeSuffix,
  onClick,
}: {
  name: SiteHeaderProps['name'];
  homeSuffix: string;
  onClick?: () => void;
}) {
  return (
    <Link
      href="/"
      aria-label={`${name.accent} ${name.rest}, ${homeSuffix}`}
      className="inline-flex min-h-11 min-w-11 items-center text-[19px] font-extrabold tracking-[-0.03em] text-ink no-underline"
      onClick={onClick}
    >
      {name.accent}
      <span className="text-signal">.</span>
    </Link>
  );
}

/**
 * The top bar on the frame's top row: brand, page links and the room link, with a dashed rule
 * under it and a 2px signal line that fills as the page scrolls. Phones get a Sheet menu.
 */
export function SiteHeader({
  name,
  links,
  room,
  menuLabels,
  navLabel,
  showActive = true,
}: SiteHeaderProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const current = (href: string) => showActive && isActive(pathname, href);
  const close = () => setOpen(false);

  // The sheet is phone-only: close it if the window widens past the breakpoint while it is open,
  // so the overlay, scroll lock and focus trap don't outlive the hidden menu.
  useEffect(() => {
    if (!open) return;
    const desk = window.matchMedia('(min-width: 56.25rem)');
    const onChange = () => desk.matches && setOpen(false);
    onChange();
    desk.addEventListener('change', onChange);
    return () => desk.removeEventListener('change', onChange);
  }, [open]);

  return (
    <header className="rule-bleed-b sticky top-0 z-20 bleed">
      {/* The header covers the frame's fixed side rules, so its row draws them again. */}
      <div className="flex h-15 items-center justify-between gap-6 px-6 rule-x desk:h-16 desk:px-10">
        <Brand name={name} homeSuffix={menuLabels.homeSuffix} />

        <nav aria-label={navLabel} className="hidden items-center gap-0.5 desk:flex">
          {links.map((link) => {
            const on = current(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={on ? 'page' : undefined}
                className={cn(
                  'inline-flex h-[38px] items-center rounded-pill px-[13px] text-[15px] no-underline transition-colors duration-200 ease-out-soft',
                  on ? 'bg-ink text-bg' : 'text-ink hover:bg-ink hover:text-bg',
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {room ? (
          <Button asChild variant="ghost" size="sm" className="hidden desk:inline-flex">
            <Link href={room.href}>
              {room.label}
              <ArrowRight aria-hidden="true" data-arrow="" />
            </Link>
          </Button>
        ) : (
          <span aria-hidden="true" className="hidden desk:block" />
        )}

        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="sm" className="desk:hidden">
              <Menu aria-hidden="true" />
              {menuLabels.open}
            </Button>
          </SheetTrigger>
          <SheetContent
            side="top"
            showCloseButton={false}
            className="inset-x-3 top-3 gap-0 rounded-lg border p-2 desk:hidden"
          >
            <SheetTitle className="sr-only">{menuLabels.open}</SheetTitle>
            <SheetDescription className="sr-only">{menuLabels.description}</SheetDescription>
            <div className="flex items-center justify-between py-0.5 pr-0 pl-3">
              <Brand name={name} homeSuffix={menuLabels.homeSuffix} onClick={close} />
              <SheetClose asChild>
                <Button variant="ghost" size="sm">
                  <X aria-hidden="true" />
                  {menuLabels.close}
                </Button>
              </SheetClose>
            </div>
            <nav aria-label={navLabel} className="mt-2 flex flex-col">
              {links.map((link) => {
                const on = current(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    aria-current={on ? 'page' : undefined}
                    onClick={close}
                    className={cn(
                      'flex min-h-14 items-center justify-between rounded-sm px-4 text-xl font-medium tracking-[-0.02em] no-underline transition-colors duration-200 ease-out-soft',
                      on ? 'bg-ink text-bg' : 'text-ink hover:bg-ink hover:text-bg',
                    )}
                  >
                    <span>{link.label}</span>
                    <span
                      aria-hidden="true"
                      className={cn('size-2 rounded-pill', on ? 'bg-signal' : 'bg-transparent')}
                    />
                  </Link>
                );
              })}
            </nav>
            {room ? (
              <Button asChild className="m-1 mt-3">
                <Link href={room.href} onClick={close}>
                  {room.label}
                  <ArrowRight aria-hidden="true" data-arrow="" />
                </Link>
              </Button>
            ) : null}
          </SheetContent>
        </Sheet>
      </div>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-[calc(50%-50vw)] h-0.5 w-screen progress-line bg-signal"
      />
    </header>
  );
}
