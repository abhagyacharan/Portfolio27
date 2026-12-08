import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

/** The closing link of every panel: to the object's full page. */
export function SeeAll({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="mt-6 inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-field no-underline hover:underline"
    >
      {label}
      <ArrowRight aria-hidden="true" className="size-3.5" />
    </Link>
  );
}
