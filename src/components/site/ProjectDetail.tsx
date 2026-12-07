import Link from 'next/link';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { PillLink } from '@/components/ui';
import type { Pages, Project } from '@/content';
import { Mdx } from '@/content/Mdx';
import { isLiveHref } from '@/lib/links';
import { StackTags } from './ProjectGrid';

type ProjectDetailProps = {
  project: Project;
  next: Project | null;
  labels: Pages['ui']['project'];
};

export function ProjectDetail({ project, next, labels }: ProjectDetailProps) {
  const live = isLiveHref(project.links.live) ? project.links.live : null;
  const github = isLiveHref(project.links.github) ? project.links.github : null;
  return (
    <>
      <header className="mx-auto flex max-w-[680px] flex-col gap-[18px]">
        <Link
          href="/projects"
          className="inline-flex min-h-11 items-center gap-2 self-start text-sm text-muted no-underline transition-colors duration-200 ease-out-soft hover:text-ink"
        >
          <ArrowLeft aria-hidden="true" className="size-3.5" />
          {labels.back}
        </Link>
        <h1 className="rise text-5xl leading-[1.04] font-medium tracking-[-0.035em] desk:text-[72px]">
          {project.title}
        </h1>
        <p className="text-lg leading-normal tracking-[-0.01em] desk:text-xl">{project.oneLiner}</p>
        <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-2.5">
          <time dateTime={String(project.year)} className="font-mono text-xs text-muted">
            {project.year}
          </time>
          <StackTags stack={project.stack} />
        </div>
        {live || github ? (
          <div className="mt-2 flex flex-wrap gap-2.5">
            {live ? (
              <PillLink href={live} variant="solid" size="md">
                {labels.live}
                <ArrowUpRight aria-hidden="true" />
              </PillLink>
            ) : null}
            {github ? (
              <PillLink href={github} size="md">
                {labels.github}
                <ArrowUpRight aria-hidden="true" className="text-teal" />
              </PillLink>
            ) : null}
          </div>
        ) : null}
      </header>

      <figure className="mx-auto mt-9 mb-8 max-w-[1040px] desk:mt-14 desk:mb-12">
        <div
          role="img"
          aria-label={`${project.title}: ${labels.screenshotSoon}`}
          className="relative aspect-[16/10] overflow-hidden rounded-lg border border-glass-line bg-[image:var(--frame-hero)] shadow-panel"
        >
          <span className="absolute bottom-4 left-5 label-mono">{labels.screenshotSoon}</span>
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
            <span className="text-2xl leading-[1.2] font-medium tracking-[-0.02em]">
              <span className="text-muted">{labels.next} </span>
              <span className="transition-colors duration-200 ease-out-soft group-hover:text-teal">
                {next.title}
              </span>
            </span>
            <span
              aria-hidden="true"
              className="inline-flex size-11 shrink-0 items-center justify-center rounded-pill border border-glass-line text-teal transition-colors duration-200 ease-out-soft group-hover:border-line-strong"
            >
              <ArrowRight className="size-4" />
            </span>
          </Link>
        </nav>
      ) : null}
    </>
  );
}
