import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { RoomStill } from '../RoomStill';

type RoomPreviewProps = { label: string; alt: string; tag: string; linkLabel: string };

/** Right side of the home page: the room still, a "being built" tag and a link to /room. */
export function RoomPreview({ label, alt, tag, linkLabel }: RoomPreviewProps) {
  return (
    <aside
      aria-label={label}
      className="relative h-[70vh] min-h-[420px] overflow-hidden border-t border-line bg-bg desk:h-auto desk:min-h-0 desk:border-t-0"
    >
      <RoomStill alt={alt} sizes="(min-width: 900px) calc(100vw - 500px), 100vw" />
      <p className="absolute top-[22px] left-[22px] inline-flex items-center gap-2 rounded-pill glass px-3 py-1.5 font-mono text-xs text-muted">
        <span aria-hidden="true" className="size-1.5 shrink-0 rounded-pill bg-teal shadow-dot" />
        {tag}
      </p>
      <Link
        href="/room"
        className="absolute bottom-[22px] left-1/2 inline-flex min-h-11 -translate-x-1/2 items-center gap-2 rounded-pill glass px-[18px] text-sm font-medium whitespace-nowrap text-ink no-underline transition-colors duration-200 ease-out-soft hover:border-line-strong"
      >
        {linkLabel}
        <ArrowUpRight aria-hidden="true" className="size-4 text-teal" />
      </Link>
    </aside>
  );
}
