'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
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
  room: NavLink;
  /** Labels for the phone menu, from pages.json. */
  menuLabels: { open: string; close: string; description: string; homeSuffix: string };
  /** Turn off the active link (the 404 page). */
  showActive?: boolean;
};

function isActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

function Wordmark({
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
      className="inline-flex min-h-11 items-center gap-[7px] text-ink no-underline"
      onClick={onClick}
    >
      <span className="font-serif text-[23px] leading-none italic">{name.accent}</span>
      <span className="text-[15px] font-medium tracking-[-0.01em]">{name.rest}</span>
    </Link>
  );
}

export function SiteHeader({ name, links, room, menuLabels, showActive = true }: SiteHeaderProps) {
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
    <header className="sticky top-0 z-20 w-full border-b border-line bg-bar backdrop-blur-[20px]">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-6 py-2.5 pr-4 pl-5 desk:px-8 desk:py-3">
        <Wordmark name={name} homeSuffix={menuLabels.homeSuffix} />

        <nav aria-label="Main" className="hidden items-center gap-0.5 desk:flex">
          {links.map((link) => {
            const on = current(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={on ? 'page' : undefined}
                className={cn(
                  'inline-flex min-h-9 items-center rounded-pill px-3.5 text-sm no-underline transition-colors duration-200 ease-out-soft',
                  on ? 'bg-surface-2 text-ink' : 'text-muted hover:text-ink',
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <Button asChild variant="outline" className="hidden desk:inline-flex">
          <Link href={room.href}>
            {room.label}
            <ArrowUpRight aria-hidden="true" className="text-teal" />
          </Link>
        </Button>

        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="outline" size="lg" className="px-4 desk:hidden">
              <Menu aria-hidden="true" />
              {menuLabels.open}
            </Button>
          </SheetTrigger>
          <SheetContent
            side="top"
            showCloseButton={false}
            className="inset-x-3 top-3 gap-0 rounded-lg bg-transparent glass p-2 shadow-menu desk:hidden"
          >
            <SheetTitle className="sr-only">{menuLabels.open}</SheetTitle>
            <SheetDescription className="sr-only">{menuLabels.description}</SheetDescription>
            <div className="flex items-center justify-between py-0.5 pr-0 pl-3">
              <Wordmark name={name} homeSuffix={menuLabels.homeSuffix} onClick={close} />
              <SheetClose asChild>
                <Button variant="ghost" size="lg" className="px-4">
                  <X aria-hidden="true" />
                  {menuLabels.close}
                </Button>
              </SheetClose>
            </div>
            <Separator className="mx-2 my-2 w-auto" />
            <nav aria-label="Main" className="flex flex-col">
              {links.map((link) => {
                const on = current(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    aria-current={on ? 'page' : undefined}
                    onClick={close}
                    className={cn(
                      'flex min-h-13 items-center justify-between rounded-md px-4 text-lg tracking-[-0.01em] no-underline transition-colors duration-200 ease-out-soft',
                      on ? 'bg-surface-2 text-ink' : 'text-muted hover:text-ink',
                    )}
                  >
                    <span>{link.label}</span>
                    <span
                      aria-hidden="true"
                      className={cn('size-1.5 rounded-pill', on ? 'bg-teal' : 'bg-transparent')}
                    />
                  </Link>
                );
              })}
            </nav>
            <Separator className="mx-2 my-2 w-auto" />
            <Button asChild size="lg" className="m-1 h-12 text-[15px]">
              <Link href={room.href} onClick={close}>
                {room.label}
                <ArrowUpRight aria-hidden="true" />
              </Link>
            </Button>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
