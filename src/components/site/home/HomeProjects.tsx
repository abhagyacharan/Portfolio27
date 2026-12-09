import type { ReactNode } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { Project } from '@/content';
import { cn } from '@/lib/cn';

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
 * The featured projects as a small Signal work list. Hovering or focusing a row turns its title
 * signal orange (it does not move) and its arrow blue, while the other rows dim. Placeholder
 * projects get a muted title and a dashed arrow, and are not links.
 */
/** Shared by every home list (projects, rides, albums): the row, its dimming list, the arrow. */
export const ROW_LIST = 'group/list';
export const ROW_ITEM =
  'transition-opacity duration-[350ms] ease-out-soft not-first:rule-t group-hover/list:opacity-32 hover:opacity-100 has-[:focus-visible]:opacity-100';
export const ROW_LINK =
  'group/row grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 py-4 text-ink no-underline';
export const ROW_TITLE_HOVER =
  'transition-colors duration-[250ms] ease-out-soft group-hover/row:text-signal group-focus-visible/row:text-signal';
// Phones have no hover, so the arrow is blue there from the start.
export const ROW_ARROW =
  'grid size-11 place-items-center rounded-pill border border-line-strong max-desk:border-field max-desk:bg-field max-desk:text-on-field transition-[background-color,border-color,color] duration-[350ms] ease-out-soft group-hover/row:border-field group-hover/row:bg-field group-hover/row:text-on-field group-focus-visible/row:border-field group-focus-visible/row:bg-field group-focus-visible/row:text-on-field';

export function HomeProjects({ projects }: { projects: Project[] }) {
  return (
    <ul className="group/list">
      {projects.map((project) => (
        <li
          key={project.slug}
          className="transition-opacity duration-[350ms] ease-out-soft not-first:rule-t group-hover/list:opacity-32 hover:opacity-100 has-[:focus-visible]:opacity-100"
        >
          <RowLink
            href={project.placeholder ? null : `/projects/${project.slug}`}
            className="group/row grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 py-4 text-ink no-underline"
          >
            <span className="min-w-0">
              <span
                className={cn(
                  'block text-[22px] leading-tight font-semibold tracking-[-0.03em] transition-colors duration-[250ms] ease-out-soft',
                  project.placeholder
                    ? 'font-normal text-muted'
                    : 'group-hover/row:text-signal group-focus-visible/row:text-signal',
                )}
              >
                {project.title}
              </span>
              <span className="mt-1 block type-body-s text-ink-soft">{project.oneLiner}</span>
              <span className="mt-2 block label text-ink-soft">
                {project.stack.length > 0
                  ? project.stack.slice(0, 3).join(' · ')
                  : String(project.year)}
              </span>
            </span>
            <span
              aria-hidden="true"
              className={cn(
                'grid size-11 place-items-center rounded-pill border transition-[background-color,border-color,color] duration-[350ms] ease-out-soft',
                project.placeholder
                  ? 'border-dashed border-line-strong'
                  : 'border-line-strong group-hover/row:border-field group-hover/row:bg-field group-hover/row:text-on-field group-focus-visible/row:border-field group-focus-visible/row:bg-field group-focus-visible/row:text-on-field max-desk:border-field max-desk:bg-field max-desk:text-on-field',
              )}
            >
              <ArrowRight strokeWidth={1.75} className="size-4" />
            </span>
          </RowLink>
        </li>
      ))}
    </ul>
  );
}
