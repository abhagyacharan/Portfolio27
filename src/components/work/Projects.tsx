import type { CSSProperties, ReactNode } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Accented } from '@/components/Accented';
import { FlyArrow, LiveLink } from '@/components/LiveLink';
import { CaloreaseDemo } from '@/components/parts/calorease';
import { LedgeDemo } from '@/components/parts/ledge';
import { MockrDemo } from '@/components/parts/mockr';
import { PortfolioDemo } from '@/components/parts/portfolio';
import { TrackrDemo } from '@/components/parts/trackr';
import type { AccentTitle, Demos, Project } from '@/content';
import { cn } from '@/lib/cn';
import { isLiveHref } from '@/lib/links';

/** The working piece of each project, by slug. */
function projectDemo(slug: string, demos: Demos): ReactNode {
  switch (slug) {
    case 'ledge':
      return <LedgeDemo copy={demos.ledge} />;
    case 'trackr':
      return <TrackrDemo copy={demos.trackr} />;
    case 'this-portfolio':
      return <PortfolioDemo copy={demos.portfolio} />;
    case 'mockr':
      return <MockrDemo copy={demos.mockr} />;
    case 'calorease':
      return <CaloreaseDemo copy={demos.calorease} />;
    default:
      return null;
  }
}

type Layout = 'wide' | 'left' | 'half';
/** How each project sits on the page: under its words, beside them, or two to a row. */
const LAYOUT: Record<string, Layout> = {
  trackr: 'left',
  'this-portfolio': 'left',
  mockr: 'half',
  calorease: 'half',
};
/**
 * How tall the words over a demo are, with the space around them, so the two fit one screen. Those
 * of a `left` project are beside it on a wide screen (`fit-beside` in globals.css).
 */
const WORDS: Record<Layout, string> = {
  wide: 'calc(clamp(17px, 1.35vw, 21px) * 4.1 + 96px)',
  left: 'calc(clamp(17px, 1.35vw, 21px) * 5.5 + 100px)',
  half: 'calc(min(4.2vw, 8svh, 72px) * 0.9 + clamp(17px, 1.35vw, 21px) * 2.72 + 134px)',
};
/** How tall each demo is drawn before it is fitted to the screen (`.fit` in globals.css). */
const TALL: Record<string, string> = {
  ledge: '490px',
  trackr: '610px',
  mockr: '440px',
  calorease: '440px',
};

type Labels = { live: string; github: string };

/** What a project is called, what it is, and the way to it: where it runs, else its code. */
function Words({ project, layout, labels }: { project: Project; layout: Layout; labels: Labels }) {
  const live = isLiveHref(project.links.live) ? project.links.live : null;
  const github = isLiveHref(project.links.github) ? project.links.github : null;
  // The arrow stays on the line of the last word.
  const words = project.title.split(' ');
  const last = words.pop();
  return (
    <div
      className={cn(
        'flex flex-col gap-x-10 gap-y-4',
        layout !== 'half' && 'desk:grid desk:grid-cols-2 desk:items-start',
        layout === 'half' && 'desk:gap-y-3',
        layout === 'left' && 'min-[75rem]:flex min-[75rem]:pt-2',
      )}
    >
      <div>
        <h3 className={cn('type-big', layout === 'half' && 'desk:text-[min(4.2vw,8svh,72px)]')}>
          <Link
            href={`/projects/${project.slug}`}
            className="group text-ink no-underline focus-visible:-outline-offset-2"
          >
            {words.length > 0 ? `${words.join(' ')} ` : null}
            <span className="whitespace-nowrap">
              {last}
              <ArrowRight
                aria-hidden="true"
                strokeWidth={2.5}
                className="ml-[0.16em] inline-block size-[0.62em] align-[-0.03em] text-blue transition-[translate] duration-500 ease-spring group-hover:translate-x-[0.14em]"
              />
            </span>
          </Link>
        </h3>
        <p
          className={cn(
            'mt-3 max-w-[34em] text-[15px] leading-[1.35] text-muted',
            layout === 'half' && 'desk:mt-1.5',
          )}
        >
          <span className="mr-[0.7em] font-semibold text-ink-soft tabular-nums">
            {project.year}
          </span>
          {project.stack.join(', ')}
        </p>
      </div>
      <div>
        <p className="max-w-[36em] type-lede text-ink-soft desk:text-[clamp(17px,1.35vw,21px)]">
          {project.oneLiner}
        </p>
        {live || github ? (
          <p className={cn('mt-5', layout === 'left' ? 'desk:mt-4 min-[75rem]:mt-6' : 'desk:mt-4')}>
            {live ? (
              <LiveLink href={live} label={labels.live} />
            ) : (
              <a href={github!} className="button button-quiet">
                {labels.github}
                <FlyArrow />
              </a>
            )}
          </p>
        ) : null}
      </div>
    </div>
  );
}

/** Everything I've built, each with a piece of it that works right here. */
export function Projects({
  projects,
  title,
  placeholderLabel,
  labels,
  demos,
}: {
  projects: Project[];
  title: AccentTitle;
  placeholderLabel: string;
  labels: Labels;
  demos: Demos;
}) {
  return (
    <section id="projects" aria-labelledby="projects-heading" className="wrap pt-28 desk:pt-32">
      <h2 id="projects-heading" data-lane="" className="type-huge">
        <Accented title={title} />
      </h2>
      <div className="mt-16 grid gap-x-8 gap-y-24 desk:mt-[max(110px,19svh)] desk:grid-cols-2 desk:gap-y-36">
        {projects.map((project) => {
          if (project.placeholder) {
            return (
              <article
                key={project.slug}
                className="rounded-(--block) border-2 border-dashed border-line-strong p-6 desk:col-span-2 desk:grid desk:grid-cols-2 desk:items-end desk:gap-12 desk:p-14"
              >
                <h3 className="type-big">
                  {project.title}
                  <span aria-hidden="true" className="caret text-orange" />
                </h3>
                <div className="mt-6 desk:mt-0">
                  <p className="text-[17px] font-bold text-blue">{placeholderLabel}</p>
                  <p className="mt-1 max-w-[30em] type-lede text-ink-soft">{project.oneLiner}</p>
                </div>
              </article>
            );
          }
          const layout = LAYOUT[project.slug] ?? 'wide';
          return (
            <article
              key={project.slug}
              data-frame=""
              className={cn(
                'flex min-w-0 flex-col gap-7 desk:gap-6',
                layout === 'half' ? 'desk:col-span-2 min-[75rem]:col-span-1' : 'desk:col-span-2',
                layout === 'left' &&
                  'min-[75rem]:grid min-[75rem]:grid-cols-[minmax(min-content,1fr)_minmax(0,2.6fr)] min-[75rem]:gap-12',
              )}
            >
              <Words project={project} layout={layout} labels={labels} />
              <div
                className={cn(
                  'fit',
                  layout === 'wide' && 'fit-wide',
                  layout === 'left' && 'fit-beside',
                  layout === 'half' && 'fit-half desk:mt-auto',
                )}
                style={{ '--over': WORDS[layout], '--tall': TALL[project.slug] } as CSSProperties}
              >
                {projectDemo(project.slug, demos)}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
