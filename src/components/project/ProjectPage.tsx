import Link from 'next/link';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { FlyArrow, LiveLink } from '@/components/LiveLink';
import type { Pages, Project } from '@/content';
import { Mdx } from '@/content/Mdx';
import { isLiveHref } from '@/lib/links';
import { ScreenshotStrip } from './ScreenshotStrip';

type ProjectPageProps = {
  project: Project;
  next: Project | null;
  labels: Pages['ui']['project'];
};

/** A project's page: what it is, screenshots, the write-up, the next one. */
export function ProjectPage({ project, next, labels }: ProjectPageProps) {
  const live = isLiveHref(project.links.live) ? project.links.live : null;
  const github = isLiveHref(project.links.github) ? project.links.github : null;
  return (
    <>
      <header className="wrap pt-[calc(var(--header)+20px)] desk:pt-[calc(var(--header)+44px)]">
        <Link
          href="/#projects"
          className="relative z-1 inline-flex min-h-11 items-center gap-2 quiet-link text-[17px] font-semibold"
        >
          <ArrowLeft aria-hidden="true" className="size-5" />
          {labels.back}
        </Link>
        <h1 className="mt-3 type-huge desk:text-[min(12vw,200px)]">{project.title}</h1>
        <div className="mt-8 grid gap-x-12 gap-y-9 desk:mt-12 desk:grid-cols-2">
          <p className="max-w-[32em] type-lede">{project.oneLiner}</p>
          <dl className="flex flex-col gap-4 desk:pl-[10%]">
            <div className="grid grid-cols-[4.5rem_minmax(0,1fr)] type-lede">
              <dt className="text-muted">{labels.year}</dt>
              <dd>
                <time dateTime={String(project.year)}>{project.year}</time>
              </dd>
            </div>
            {project.stack.length > 0 ? (
              <div className="grid grid-cols-[4.5rem_minmax(0,1fr)] type-lede">
                <dt className="text-muted">{labels.stack}</dt>
                <dd>{project.stack.join(', ')}</dd>
              </div>
            ) : null}
            {live || github ? (
              <div>
                <dt className="sr-only">{labels.links}</dt>
                <dd className="flex flex-wrap gap-2 pt-2">
                  {live ? <LiveLink href={live} label={labels.live} /> : null}
                  {github ? (
                    <a href={github} className="button button-quiet">
                      {labels.github}
                      <FlyArrow />
                    </a>
                  ) : null}
                </dd>
              </div>
            ) : null}
          </dl>
        </div>
      </header>

      {/* No screenshots yet: no block at all. */}
      {project.screenshots.length > 0 ? (
        <div className="mt-12 desk:mt-16">
          <ScreenshotStrip
            shots={project.screenshots}
            labels={{
              region: `${project.title}: ${labels.screenshots}`,
              previous: labels.previousShot,
              next: labels.nextShot,
              shot: labels.shot,
            }}
          />
        </div>
      ) : null}

      <article className="wrap py-20 desk:py-36">
        <Mdx source={project.source} />
      </article>

      {next ? (
        <nav aria-label={labels.more} className="wrap pb-32 desk:pb-44">
          <Link href={`/projects/${next.slug}`} className="group block text-ink no-underline">
            <span className="type-lede text-muted">{labels.next}</span>
            <span className="mt-2 flex items-center justify-between gap-6 type-huge">
              {next.title}
              <ArrowRight
                aria-hidden="true"
                strokeWidth={2.5}
                className="size-[0.62em] shrink-0 text-blue transition-[translate] duration-500 ease-spring group-hover:translate-x-3"
              />
            </span>
          </Link>
        </nav>
      ) : null}
    </>
  );
}
