import Link from 'next/link';
import { PillLink } from '@/components/ui';
import type { Project } from '@/content';
import { Mdx } from '@/content/Mdx';
import { ArrowLeftIcon, ArrowRightIcon } from './icons';
import { StackTags } from './ProjectGrid';

type ProjectDetailProps = { project: Project; next: Project | null };

export function ProjectDetail({ project, next }: ProjectDetailProps) {
  const { links } = project;
  return (
    <>
      <header className="mx-auto flex max-w-[680px] flex-col gap-[18px]">
        <Link
          href="/projects"
          className="inline-flex min-h-11 items-center gap-2 self-start text-sm text-muted no-underline transition-colors duration-200 ease-out-soft hover:text-ink"
        >
          <ArrowLeftIcon />
          All projects
        </Link>
        <p className="label-mono">Project · {project.year}</p>
        <h1 className="text-5xl leading-[1.04] font-medium tracking-[-0.035em] desk:text-[72px]">
          {project.title}
        </h1>
        <p className="text-lg leading-normal tracking-[-0.01em] desk:text-xl">{project.oneLiner}</p>
        <StackTags stack={project.stack} className="mt-1" />
        {links.live || links.github ? (
          <div className="mt-2 flex flex-wrap gap-2.5">
            {links.live ? (
              <PillLink href={links.live} variant="solid" size="md">
                Live site <span aria-hidden="true">↗</span>
              </PillLink>
            ) : null}
            {links.github ? (
              <PillLink href={links.github} size="md">
                GitHub{' '}
                <span aria-hidden="true" className="text-teal">
                  ↗
                </span>
              </PillLink>
            ) : null}
          </div>
        ) : null}
      </header>

      <figure className="mx-auto mt-9 mb-8 max-w-[1040px] desk:mt-14 desk:mb-12">
        <div
          role="img"
          aria-label={`${project.title}: screenshot coming soon`}
          className="relative aspect-[16/10] overflow-hidden rounded-lg border border-glass-line bg-[image:var(--frame-hero)] shadow-panel"
        >
          <span className="absolute bottom-4 left-5 label-mono">Screenshot · coming soon</span>
        </div>
      </figure>

      <article className="mx-auto max-w-[680px]">
        <Mdx source={project.source} />
      </article>

      {next ? (
        <nav
          aria-label="More projects"
          className="mx-auto mt-16 max-w-[680px] border-t border-line"
        >
          <Link
            href={`/projects/${next.slug}`}
            className="group flex items-center justify-between gap-4 py-7 text-ink no-underline"
          >
            <span className="flex flex-col gap-1.5">
              <span className="label-mono">Next project</span>
              <span className="text-2xl leading-[1.2] font-medium tracking-[-0.02em] transition-colors duration-200 ease-out-soft group-hover:text-teal">
                {next.title}
              </span>
            </span>
            <span
              aria-hidden="true"
              className="inline-flex size-11 shrink-0 items-center justify-center rounded-pill border border-glass-line text-teal transition-colors duration-200 ease-out-soft group-hover:border-line-strong"
            >
              <ArrowRightIcon size={16} />
            </span>
          </Link>
        </nav>
      ) : null}
    </>
  );
}
