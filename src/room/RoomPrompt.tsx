import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

/**
 * Stub: a full-width link that invites the visitor into the 3D room. The room shell package
 * replaces the internals; `label` stays.
 */
export function RoomPrompt({ label, href = '/room' }: { label: string; href?: string }) {
  return (
    <Link
      href={href}
      className="flex min-h-16 w-full items-center justify-between gap-3 px-6 text-ink no-underline desk:px-10"
    >
      {label}
      <ArrowRight aria-hidden="true" strokeWidth={1.75} className="size-4" />
    </Link>
  );
}
