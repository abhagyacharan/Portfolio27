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
    // Laid out by its own width (a container query), not the window's: vertical in a half column,
    // horizontal when it has the room (48rem and up).
    <div className="@container">
      <div className="relative mt-2 @3xl:mt-0 @3xl:h-[300px]">
        {/* The desktop line: solid to 80 percent, dashed after. Outside the list: decoration only. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-1/2 hidden h-[var(--rule-w)] @3xl:block"
        >
          <span
            className={cn('absolute inset-y-0 left-0 origin-left bg-ink', draw)}
            style={{ width: `${SOLID_END}%` }}
          />
          {/* Stops short of the "?" ring (24px, centred on the right edge) instead of running
              through it. */}
          <span
            className={cn('absolute inset-y-0 right-[18px]', DASH_X)}
            style={{ width: `calc(${100 - SOLID_END}% - 18px)` }}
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
                className="relative pb-8 pl-8 @3xl:absolute @3xl:top-1/2 @3xl:left-[var(--x)] @3xl:w-0 @3xl:p-0"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    // The last one stops at the "?" ring instead of running through it.
                    'absolute top-3 left-[5px] w-[var(--rule-w)] @3xl:hidden',
                    index === lastIndex ? 'bottom-0' : '-bottom-3',
                    connector,
                  )}
                />
                <span
                  aria-hidden="true"
                  className="absolute top-1.5 left-0 size-3 rounded-pill bg-ink @3xl:top-0 @3xl:-translate-x-1/2 @3xl:-translate-y-1/2"
                />
                <div
                  className={cn(
                    '@3xl:absolute @3xl:w-56',
                    above ? '@3xl:bottom-5' : '@3xl:top-5',
                    rightAligned ? '@3xl:right-0 @3xl:text-right' : '@3xl:left-0',
                  )}
                >
                  <b className="block text-base leading-snug font-semibold tracking-[-0.02em] desk:text-lg">
                    {step.title}
                  </b>
                  <span className="mt-1 block type-body-s">{step.sub}</span>
                  <span className="mt-1.5 block label">{step.range}</span>
                </div>
              </li>
            );
          })}

          <li className="relative pl-8 @3xl:absolute @3xl:top-1/2 @3xl:right-0 @3xl:left-auto @3xl:w-0 @3xl:p-0">
            <span
              aria-hidden="true"
              className="absolute top-0 left-[-6px] grid size-[24px] place-items-center rounded-pill border-[length:var(--rule-w)] border-dashed border-ink text-sm leading-none font-semibold @3xl:top-0 @3xl:left-0 @3xl:-translate-x-1/2 @3xl:-translate-y-1/2"
            >
              ?
            </span>
            <p className="type-title text-balance @3xl:absolute @3xl:right-0 @3xl:bottom-8 @3xl:w-32 @3xl:text-right">
              {copy.next}
            </p>
          </li>
        </ol>
      </div>
    </div>
  );
}
