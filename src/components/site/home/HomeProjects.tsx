import type { ReactNode } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { Project } from '@/content';
import { cn } from '@/lib/cn';
import { HoverPreview } from '../HoverPreview';

/** A link when there is a page to go to, otherwise a plain block with the same layout. */
function RowLink({
  href,
  className,
  children,
}: {
  href: string | null;
  className: string;
  children: ReactNode;
}) {
  if (!href) return <div className={className}>{children}</div>;
  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}

/**
 * The featured projects as a small Signal work list: hovering a row slides its title and turns
 * its arrow to point out while the other rows dim. Placeholder projects get a muted title and a
 * dashed arrow.
 */
export function HomeProjects({ projects }: { projects: Project[] }) {
  return (
    <HoverPreview covers={projects.map((project) => project.cover)}>
      <ul className="group/list -my-4">
        {projects.map((project, index) => (
          <li
            key={project.slug}
            data-preview-row={index}
            className="border-t border-line transition-opacity duration-[350ms] ease-out-soft group-hover/list:opacity-32 first:border-t-0 hover:opacity-100 has-[:focus-visible]:opacity-100"
          >
            {/* A placeholder has no page yet: a plain row, as on /projects. */}
            <RowLink
              href={project.placeholder ? null : `/projects/${project.slug}`}
              className="group/row grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 py-4 text-ink no-underline"
            >
              <span className="min-w-0">
                <span
                  className={cn(
                    'block text-[22px] leading-tight font-semibold tracking-[-0.03em] transition-transform duration-500 ease-out-soft motion-safe:group-hover/row:translate-x-3 motion-safe:group-focus-visible/row:translate-x-3',
                    project.placeholder && 'font-normal text-muted',
                  )}
                >
                  {project.title}
                </span>
                <span className="mt-1 block type-body-s text-muted">{project.oneLiner}</span>
                <span className="mt-2 block label">
                  {project.stack.length > 0
                    ? project.stack.slice(0, 3).join(' · ')
                    : String(project.year)}
                </span>
              </span>
              <span
                aria-hidden="true"
                className={cn(
                  'grid size-11 place-items-center rounded-pill border transition-[background-color,border-color,color,rotate] duration-[350ms] ease-out-soft group-hover/row:border-ink group-hover/row:bg-ink group-hover/row:text-bg group-focus-visible/row:border-ink group-focus-visible/row:bg-ink group-focus-visible/row:text-bg motion-safe:group-hover/row:-rotate-45 motion-safe:group-focus-visible/row:-rotate-45',
                  project.placeholder ? 'border-dashed border-line-strong' : 'border-line-strong',
                )}
              >
                <ArrowRight strokeWidth={1.75} className="size-4" />
              </span>
            </RowLink>
          </li>
        ))}
      </ul>
    </HoverPreview>
  );
}
