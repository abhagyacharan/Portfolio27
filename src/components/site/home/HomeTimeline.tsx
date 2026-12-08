import type { Site } from '@/content';
import { formatRange } from '@/lib/dates';
import { cn } from '@/lib/cn';
import { SOLID_END, timelinePositions } from './timeline';

type HomeTimelineProps = {
  education: Site['education'];
  work: Site['work'];
  copy: { next: string; present: string };
};

type Step = {
  key: string;
  title: string;
  sub: string;
  range: string;
};

/** A repeating dash drawn with the site's dash tokens, in the current text colour. */
const DASH_X =
  '[background:repeating-linear-gradient(to_right,var(--ink)_0_var(--dash),transparent_var(--dash)_calc(var(--dash)+var(--dash-gap)))]';
const DASH_Y =
  '[background:repeating-linear-gradient(to_bottom,var(--ink)_0_var(--dash),transparent_var(--dash)_calc(var(--dash)+var(--dash-gap)))]';

/**
 * Education and work as a running bar: school, internship and current job on a solid line (0, 40
 * and 80 percent), then a dashed stretch that ends in a "What's next?" marker. On phones it
 * stacks, with the same solid-then-dashed line. The line draws in as it scrolls into view where
 * the browser supports it, and is simply drawn otherwise (and under reduced motion). The list is
 * the readable version; the lines and dots are decoration.
 */
export function HomeTimeline({ education, work, copy }: HomeTimelineProps) {
  const school = education[0];
  const steps: Step[] = [
    ...(school
      ? [
          {
            key: 'school',
            title: school.degree,
            sub: `${school.school}, ${school.place}`,
            range: formatRange(school.start, school.end),
          },
        ]
      : []),
    ...work.map((job) => ({
      key: `${job.org}-${job.start}`,
      title: job.role,
      sub: job.org,
      range: formatRange(job.start, job.end, copy.present),
    })),
  ];
  const positions = timelinePositions(steps.length);
  const lastIndex = steps.length - 1;

  const draw =
    'supports-[animation-timeline:view()]:motion-safe:[transform:scaleX(0)] supports-[animation-timeline:view()]:motion-safe:[animation:grow-x_linear_both] supports-[animation-timeline:view()]:motion-safe:[animation-timeline:view()] supports-[animation-timeline:view()]:motion-safe:[animation-range:entry_10%_cover_45%]';

  return (
    <div className="relative mt-2 desk:mt-0 desk:h-[300px]">
      {/* The desktop line: solid to 80 percent, dashed after. Outside the list: decoration only. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-1/2 hidden h-[var(--rule-w)] desk:block"
      >
        <span
          className={cn('absolute inset-y-0 left-0 origin-left bg-ink', draw)}
          style={{ width: `${SOLID_END}%` }}
        />
        <span
          className={cn('absolute inset-y-0 right-0', DASH_X)}
          style={{ width: `${100 - SOLID_END}%` }}
        />
      </div>

      <ol className="list-none">
        {steps.map((step, index) => {
          const above = index % 2 === 1;
          const rightAligned = index === lastIndex && index > 0;
          const connector = index === lastIndex ? DASH_Y : 'bg-ink';
          return (
            <li
              key={step.key}
              style={{ ['--x' as string]: `${positions[index]}%` }}
              className="relative pb-8 pl-8 desk:absolute desk:top-1/2 desk:left-[var(--x)] desk:w-0 desk:p-0"
            >
              <span
                aria-hidden="true"
                className={cn(
                  'absolute top-3 -bottom-3 left-[5px] w-[var(--rule-w)] desk:hidden',
                  connector,
                )}
              />
              <span
                aria-hidden="true"
                className="absolute top-1.5 left-0 size-3 rounded-pill bg-ink desk:top-0 desk:-translate-x-1/2 desk:-translate-y-1/2"
              />
              <div
                className={cn(
                  'desk:absolute desk:w-56',
                  above ? 'desk:bottom-5' : 'desk:top-5',
                  rightAligned ? 'desk:right-0 desk:text-right' : 'desk:left-0',
                )}
              >
                <b className="block text-lg leading-snug font-semibold tracking-[-0.02em]">
                  {step.title}
                </b>
                <span className="mt-1 block type-body-s">{step.sub}</span>
                <span className="mt-1.5 block label">{step.range}</span>
              </div>
            </li>
          );
        })}

        <li className="relative pl-8 desk:absolute desk:top-1/2 desk:right-0 desk:left-auto desk:w-0 desk:p-0">
          <span
            aria-hidden="true"
            className="absolute top-0 left-[-6px] grid size-[24px] place-items-center rounded-pill border-[length:var(--rule-w)] border-dashed border-ink text-sm leading-none font-semibold desk:top-0 desk:left-0 desk:-translate-x-1/2 desk:-translate-y-1/2"
          >
            ?
          </span>
          <p className="type-title text-balance desk:absolute desk:right-0 desk:bottom-8 desk:w-32 desk:text-right">
            {copy.next}
          </p>
        </li>
      </ol>
    </div>
  );
}
