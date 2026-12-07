import Link from 'next/link';
import { cn } from '@/lib/cn';

type HomeRowProps = {
  title: string;
  meta: string;
  sub: string;
  /** Makes the row a link (projects). */
  href?: string;
  /** Placeholder rows are muted with a dashed underline. */
  placeholder?: boolean;
};

const rowClasses =
  'grid grid-cols-[1fr_auto] gap-x-4 gap-y-0.5 border-t border-line py-3 last:border-b';

/** One row in the home column (work, projects, education), as in the prototype. */
export function HomeRow({ title, meta, sub, href, placeholder = false }: HomeRowProps) {
  const content = (
    <>
      <b
        className={cn(
          'font-medium transition-colors duration-200 ease-out-soft',
          href && 'group-hover:text-muted',
          placeholder &&
            'text-muted underline decoration-line-strong decoration-dashed decoration-1 underline-offset-4',
        )}
      >
        {title}
      </b>
      <span className="text-[13px] whitespace-nowrap text-muted">{meta}</span>
      <span className="col-span-full text-[13.5px] text-muted">{sub}</span>
    </>
  );
  if (!href) return <div className={rowClasses}>{content}</div>;
  return (
    <Link
      href={href}
      className={cn(
        rowClasses,
        'group text-ink no-underline transition-[padding] duration-200 ease-out-soft motion-safe:hover:pl-1.5',
      )}
    >
      {content}
    </Link>
  );
}
