import Link from 'next/link';
import type { ComponentProps } from 'react';
import { Button } from './button';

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

/** A link styled as a Button: solid (primary) or outline, small or medium. */
export function PillLink({ href, variant = 'outline', size = 'sm', ...props }: PillLinkProps) {
  const buttonVariant = variant === 'solid' ? 'default' : size === 'sm' ? 'quiet' : 'outline';
  return (
    <Button asChild variant={buttonVariant} size={size === 'sm' ? 'sm' : 'lg'}>
      {isPagePath(href) ? <Link href={href} {...props} /> : <a href={href} {...props} />}
    </Button>
  );
}
