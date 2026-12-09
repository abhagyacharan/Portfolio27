import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { Cell, Cells, Field, PillLink, Section } from '@/components/ui';
import type { Pages, Project } from '@/content';
import { Mdx } from '@/content/Mdx';
import { isLiveHref } from '@/lib/links';
import { risingWords } from './AccentTitle';
import { ArrowDisc, StackTags } from './ProjectGrid';

type ProjectDetailProps = {
  project: Project;
  next: Project | null;
  labels: Pages['ui']['project'];
};

/** The title's words, rising in one after another on load. */
function RisingTitle({ text }: { text: string }) {
  return risingWords(text).nodes;
}

/**
 * A project page on the grid: title and one-liner beside the meta cell (the page's blue field),
 * a screenshot slot, the write-up in Signal's Prose, and a row linking to the next project.
 */
export function ProjectDetail({ project, next, labels }: ProjectDetailProps) {
  const live = isLiveHref(project.links.live) ? project.links.live : null;
  const github = isLiveHref(project.links.github) ? project.links.github : null;
  return (
    <>
      <Section as="header" marks>
        <Cells cols="wide">
          <Cell
            pad="none"
            className="flex flex-col px-6 pt-6 pb-10 desk:px-10 desk:pt-8 desk:pb-12"
          >
            <Link
              href="/#projects"
              className="group inline-flex min-h-11 items-center gap-2 self-start text-sm text-muted no-underline transition-colors duration-200 ease-out-soft hover:text-ink"
            >
              <ArrowLeft
                aria-hidden="true"
                strokeWidth={1.75}
                className="size-3.5 transition-transform duration-[350ms] ease-out-soft motion-safe:group-hover:-translate-x-0.5"
              />
              {labels.back}
            </Link>
            <h1 className="mt-10 type-display-xl desk:mt-16">
              <RisingTitle text={project.title} />
            </h1>
            <p className="mt-6 max-w-[34ch] type-lede text-ink desk:mt-8">{project.oneLiner}</p>
          </Cell>
          <Field pad="lg" className="flex flex-col justify-end">
            <dl className="flex flex-col gap-6">
              <div className="flex flex-col gap-2">
                <dt className="label">{labels.year}</dt>
                <dd className="type-title">
                  <time dateTime={String(project.year)}>{project.year}</time>
                </dd>
              </div>
              {project.stack.length > 0 ? (
                <div className="flex flex-col gap-2.5">
                  <dt className="label">{labels.stack}</dt>
                  <dd>
                    <StackTags stack={project.stack} />
                  </dd>
                </div>
              ) : null}
              {live || github ? (
                <div className="flex flex-col gap-2.5">
                  <dt className="label">{labels.links}</dt>
                  <dd className="flex flex-wrap gap-2.5">
                    {live ? (
                      <PillLink href={live} variant="solid" size="md">
                        {labels.live}
                        <ArrowUpRight aria-hidden="true" strokeWidth={1.75} />
                      </PillLink>
                    ) : null}
                    {github ? (
                      <PillLink href={github} size="md">
                        {labels.github}
                        <ArrowUpRight aria-hidden="true" strokeWidth={1.75} />
                      </PillLink>
                    ) : null}
                  </dd>
                </div>
              ) : null}
            </dl>
          </Field>
        </Cells>
      </Section>

      <Section className="reveal">
        <Cell pad="lg">
          {project.screenshot ? (
            <Image
              src={project.screenshot.src}
              alt={project.screenshot.alt}
              width={2400}
              height={1500}
              sizes="(min-width: 1440px) 1360px, 100vw"
              className="aspect-[4/3] w-full bg-surface-alt object-cover object-top desk:aspect-[16/9]"
            />
          ) : (
            <div
              role="img"
              aria-label={`${project.title}: ${labels.screenshotSoon}`}
              className="relative isolate flex aspect-[4/3] items-end overflow-hidden bg-surface-alt p-5 desk:aspect-[21/9]"
            >
              <span
                aria-hidden="true"
                className="absolute inset-0 -z-10 bg-[radial-gradient(circle,var(--line)_1.5px,transparent_1.6px)] bg-size-[24px_24px]"
              />
              <span className="label">{labels.screenshotSoon}</span>
            </div>
          )}
        </Cell>
      </Section>

      <Section className="reveal">
        <Cell pad="lg" className="desk:py-16">
          <article>
            <Mdx source={project.source} />
          </article>
        </Cell>
      </Section>

      {next ? (
        <Section as="nav" aria-label={labels.more}>
          <Link
            href={`/projects/${next.slug}`}
            className="group flex items-center justify-between gap-6 px-6 py-8 text-ink no-underline desk:px-10 desk:py-12"
          >
            <span className="flex min-w-0 flex-col gap-3">
              <span className="text-[15px] text-muted">{labels.next}</span>
              <span className="type-display-l transition-colors duration-500 ease-out-soft desk:group-hover:text-signal desk:group-focus-visible:text-signal">
                {next.title}
              </span>
            </span>
            <ArrowDisc />
          </Link>
        </Section>
      ) : null}
    </>
  );
}
