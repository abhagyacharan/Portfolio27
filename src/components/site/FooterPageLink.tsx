'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { isActive } from './nav-active';

/** One of the footer's page links, marked as the current page when it is (or contains) the path. */
export function FooterPageLink({
  href,
  className,
  children,
}: {
  href: string;
  className?: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  return (
    <Link
      href={href}
      aria-current={isActive(pathname, { href }) ? 'page' : undefined}
      className={className}
    >
      {children}
    </Link>
  );
}
