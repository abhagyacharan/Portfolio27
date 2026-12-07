import Link from 'next/link';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/cn';

type PillLinkProps = Omit<ComponentProps<'a'>, 'href'> & {
  href: string;
  variant?: 'solid' | 'outline';
  /** `sm`: the home page's small pills. `md`: the subpages' 44px buttons. */
  size?: 'sm' | 'md';
};

/** Same-site page paths go through next/link; files, mailto, # and other sites use a plain <a>. */
function isPagePath(href: string): boolean {
  return href.startsWith('/') && !href.startsWith('//') && !/\.[a-z0-9]+$/i.test(href);
}

export function PillLink({
  href,
  variant = 'outline',
  size = 'sm',
  className,
  ...props
}: PillLinkProps) {
  const classes = cn(
    'inline-flex items-center gap-2 rounded-pill border no-underline transition-[color,background-color,border-color,opacity] duration-200 ease-out-soft',
    size === 'sm' ? 'px-3 py-[7px] text-[13px]' : 'min-h-11 px-5 text-sm font-medium',
    variant === 'solid' && 'border-ink bg-ink text-bg hover:opacity-90',
    variant === 'outline' &&
      size === 'sm' &&
      'border-line text-muted hover:border-line-strong hover:text-ink',
    variant === 'outline' &&
      size === 'md' &&
      'border-glass-line bg-surface-1 text-ink hover:border-line-strong',
    className,
  );
  return isPagePath(href) ? (
    <Link href={href} className={classes} {...props} />
  ) : (
    <a href={href} className={classes} {...props} />
  );
}
