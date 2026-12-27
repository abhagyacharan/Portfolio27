import { ArrowUpRight } from 'lucide-react';
import { cn } from '@/lib/cn';

/** The arrow of a link that leaves the site: point at the link and it flies off as another arrives. */
export function FlyArrow() {
  return (
    <span aria-hidden="true" className="fly-arrow">
      <ArrowUpRight />
      <ArrowUpRight />
    </span>
  );
}

/** The way to a project that is running somewhere. */
export function LiveLink({
  href,
  label,
  className,
}: {
  href: string;
  label: string;
  className?: string;
}) {
  return (
    <a href={href} className={cn('button button-live', className)}>
      {label}
      <FlyArrow />
    </a>
  );
}
