import Link from 'next/link';
import type { ComponentProps } from 'react';
import { Button } from './button';

type PillLinkProps = Omit<ComponentProps<'a'>, 'href'> & {
  href: string;
  /** Button variant: `solid` (the main action), `ghost` (secondary), `signal` (inside ink). */
  variant?: 'solid' | 'ghost' | 'signal';
  /** `sm`: 40px (44px on touch), for compact rows. `md`: the 48px button. */
  size?: 'sm' | 'md';
};

/** Same-site page paths go through next/link; files, mailto, # and other sites use a plain <a>. */
function isPagePath(href: string): boolean {
  return href.startsWith('/') && !href.startsWith('//') && !/\.[a-z0-9]+$/i.test(href);
}

/** A link styled as a Signal pill Button. */
export function PillLink({ href, variant = 'ghost', size = 'sm', ...props }: PillLinkProps) {
  return (
    <Button asChild variant={variant} size={size === 'sm' ? 'sm' : 'default'}>
      {isPagePath(href) ? <Link href={href} {...props} /> : <a href={href} {...props} />}
    </Button>
  );
}
