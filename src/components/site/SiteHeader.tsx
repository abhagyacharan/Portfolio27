'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useId, useRef, useState, type FocusEvent } from 'react';
import { cn } from '@/lib/cn';
import { CloseIcon, MenuIcon } from './icons';

export type NavLink = { href: string; label: string };

type SiteHeaderProps = {
  name: { accent: string; rest: string };
  links: NavLink[];
  room: NavLink;
  /** Labels for the phone menu button. */
  menuLabels?: { open: string; close: string };
  /** Turn off the active link (the 404 page). */
  showActive?: boolean;
};

function isActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader({
  name,
  links,
  room,
  menuLabels = { open: 'Menu', close: 'Close' },
  showActive = true,
}: SiteHeaderProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  // Escape closes the menu and returns focus to the button.
  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      }
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open]);

  // Close when focus leaves the header (tabbing past the last menu item).
  function onBlur(event: FocusEvent<HTMLElement>) {
    if (open && !event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setOpen(false);
    }
  }

  const close = () => setOpen(false);
  const current = (href: string) => showActive && isActive(pathname, href);

  return (
    <header onBlur={onBlur} className="relative z-20 w-full border-b border-line">
      {/* Bar fill on its own layer: a backdrop-filter on <header> would stop the menu's glass
          from blurring the page behind it. */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-bar backdrop-blur-[20px]" />
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-6 py-2.5 pr-4 pl-5 desk:px-8 desk:py-3.5">
        <Link
          href="/"
          aria-label={`${name.accent} ${name.rest}, home`}
          className="inline-flex min-h-11 items-center gap-[7px] text-ink no-underline"
          onClick={close}
        >
          <span className="font-serif text-[23px] leading-none italic">{name.accent}</span>
          <span className="text-[15px] font-medium tracking-[-0.01em]">{name.rest}</span>
        </Link>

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

        <Link
          href={room.href}
          className="hidden min-h-10 items-center gap-2 rounded-pill border border-glass-line bg-surface-1 px-[18px] text-sm font-medium text-ink no-underline transition-colors duration-200 ease-out-soft hover:border-line-strong desk:inline-flex"
        >
          {room.label}{' '}
          <span aria-hidden="true" className="text-teal">
            ↗
          </span>
        </Link>

        <button
          ref={buttonRef}
          type="button"
          aria-expanded={open}
          aria-controls={menuId}
          onClick={() => setOpen((value) => !value)}
          className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-pill border border-glass-line bg-surface-1 px-4 text-sm font-medium text-ink transition-colors duration-200 ease-out-soft hover:border-line-strong desk:hidden"
        >
          {open ? <CloseIcon /> : <MenuIcon />}
          <span>{open ? menuLabels.close : menuLabels.open}</span>
        </button>
      </div>

      <nav
        id={menuId}
        aria-label="Main"
        hidden={!open}
        className="absolute inset-x-3 top-[calc(100%+8px)] flex flex-col rounded-lg glass p-2 shadow-menu desk:hidden"
      >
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
        <div className="mx-2 my-2 h-px bg-line" />
        <Link
          href={room.href}
          onClick={close}
          className="m-1 flex min-h-12 items-center justify-center gap-2 rounded-pill bg-ink text-[15px] font-medium text-bg no-underline transition-opacity duration-200 ease-out-soft hover:opacity-90"
        >
          {room.label} <span aria-hidden="true">↗</span>
        </Link>
      </nav>
    </header>
  );
}
