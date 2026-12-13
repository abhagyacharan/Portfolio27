import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Badge, Section, Tag } from '@/components/ui';
import { getPages, type Project } from '@/content';
import { HoverPreview } from './HoverPreview';
import { cn } from '@/lib/cn';

// Used by the project detail page and the room's desk panel.
export function StackTags({ stack, className }: { stack: string[]; className?: string }) {
  if (stack.length === 0) return null;
  return (
    <ul
      aria-label={getPages().ui.project.stack}
      className={cn('flex flex-wrap gap-1.5', className)}
    >
      {stack.map((item) => (
        <Tag as="li" key={item}>
          {item}
        </Tag>
      ))}
    </ul>
  );
}

/**
 * The square arrow box at the end of a work row. In a `group` link it fills with field blue and its
 * arrow (only the arrow, not the box) turns -45° to point out on hover and keyboard focus (desktop; no turn with reduced motion). `quiet`: the
 * dashed, still version for placeholder rows.
 */
export function ArrowDisc({ quiet = false, className }: { quiet?: boolean; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'grid size-12 shrink-0 place-items-center border desk:size-14',
        quiet
          ? 'border-dashed border-line-strong text-muted'
          : 'border-line text-ink transition-[background-color,border-color,color] duration-[350ms] ease-out-soft group-hover:border-field group-hover:bg-field group-hover:text-on-field group-focus-visible:border-field group-focus-visible:bg-field group-focus-visible:text-on-field max-desk:border-field max-desk:bg-field max-desk:text-on-field',
        className,
      )}
    >
      <ArrowRight
        strokeWidth={1.75}
        className={cn(
          'size-5',
          !quiet &&
            'transition-transform duration-[350ms] ease-out-soft motion-safe:group-hover:-rotate-45 motion-safe:group-focus-visible:-rotate-45',
        )}
      />
    </span>
  );
}

/** Row columns: number, title + line, year + stack + arrow (2 + 7 + 3 of 12, like the page
 *  header's index layout, so the dashed column rules run straight down from it). Phones keep the
 *  title, line and arrow. */
const ROW =
  'grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 desk:grid-cols-[minmax(0,2fr)_minmax(0,7fr)_minmax(0,3fr)] desk:gap-0';
const NUM = 'hidden self-stretch pt-[42px] label desk:block desk:px-10 desk:rule-r';
const MAIN = 'flex flex-col gap-3 py-7 pl-6 desk:self-stretch desk:px-10 desk:py-10 desk:rule-r';
const META = 'flex items-center justify-between gap-4 py-7 pr-6 desk:self-stretch desk:px-10';

function number(index: number): string {
  return String(index + 1).padStart(2, '0');
}

function WorkRow({ project, index }: { project: Project; index: number }) {
  return (
    <li data-preview-row={index} className="transition-opacity duration-[350ms] ease-out-soft">
      <Link
        href={`/projects/${project.slug}`}
        className={cn(ROW, 'group reveal text-ink no-underline')}
      >
        <span aria-hidden="true" className={NUM}>
          {number(index)}
        </span>
        <span className={MAIN}>
          <h3 className="type-headline transition-colors duration-300 ease-out-soft group-hover:text-signal group-focus-visible:text-signal">
            {project.title}
          </h3>
          <span className="max-w-[560px] text-[15px] leading-[1.45] text-muted desk:text-[17px] desk:leading-[1.4]">
            {project.oneLiner}
          </span>
        </span>
        <span className={META}>
          <span className="hidden flex-col gap-1 desk:flex">
            <time dateTime={String(project.year)} className="label">
              {project.year}
            </time>
            <span className="label">{project.stack.join(' · ')}</span>
          </span>
          <ArrowDisc />
        </span>
      </Link>
    </li>
  );
}

/** Signal's `--next` row: an outlined title for work that isn't out yet. Not a link. */
function NextRow({ project, index, label }: { project: Project; index: number; label: string }) {
  return (
    <li data-preview-row={index} className="transition-opacity duration-[350ms] ease-out-soft">
      <div className={cn(ROW, 'reveal')}>
        <span aria-hidden="true" className={NUM}>
          {number(index)}
        </span>
        <span className={MAIN}>
          <h3 className="type-headline text-transparent [-webkit-text-stroke:1px_var(--muted)]">
            {project.title}
          </h3>
          <span className="max-w-[560px] text-[15px] leading-[1.45] text-muted desk:text-[17px] desk:leading-[1.4]">
            {project.oneLiner}
          </span>
        </span>
        <span className={META}>
          <Badge variant="outline" className="hidden desk:inline-flex">
            {label}
          </Badge>
          <ArrowDisc quiet />
        </span>
      </div>
    </li>
  );
}

/**
 * Projects as Signal's WorkList: large rows divided by dashed rules. Hovering a row turns its
 * title signal (it does not move), fills its arrow blue, and dims the other rows to 32%. Row titles
 * are h3s: the list sits in a region under its own h2 (Work's "Things I've built").
 */
export function ProjectGrid({
  projects,
  placeholderLabel,
}: {
  projects: Project[];
  placeholderLabel: string;
}) {
  return (
    <Section as="div">
      <HoverPreview covers={projects.map((project) => project.cover)}>
        <ul className="divide-rule-y [@media(hover:hover)]:[&:hover>li:not(:hover)]:opacity-32">
          {projects.map((project, index) =>
            project.placeholder ? (
              <NextRow
                key={project.slug}
                project={project}
                index={index}
                label={placeholderLabel}
              />
            ) : (
              <WorkRow key={project.slug} project={project} index={index} />
            ),
          )}
        </ul>
      </HoverPreview>
    </Section>
  );
}
