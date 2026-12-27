import type { CSSProperties } from 'react';
import type { Site } from '@/content';
import { formatRange } from '@/lib/dates';
import { cn } from '@/lib/cn';
import { SOLID_END, stopsAt } from '@/lib/timeline';

/**
 * The path so far: school, internship and the job I have now along one
 * line, then a dashed stretch to what is next, and under it what I do at work. On a wide screen the
 * page holds while the line runs from left to right; each stop fills in as the line gets to it
 * (`path-*` in globals.css). On a phone the line runs down. Everything can be read from the start,
 * and with reduced motion or an older browser it is simply drawn.
 */
export function Path({
  heading,
  site,
  present,
  next,
}: {
  heading: string;
  site: Site;
  present: string;
  next: string;
}) {
  const stops = [
    ...site.education.map((school) => ({
      key: school.school,
      when: formatRange(school.start, school.end),
      title: school.degree,
      org: `${school.school}, ${school.place}`,
      body: undefined,
    })),
    ...site.work.map((job) => ({
      key: `${job.org}-${job.start}`,
      when: formatRange(job.start, job.end, present),
      title: job.role,
      org: job.org,
      body: job.summary,
    })),
  ];
  const at = stopsAt(stops.length);
  // Newest first, like a CV; each lights up with its own stop.
  const jobs = stops
    .map((stop, index) => ({ ...stop, at: at[index]! }))
    .filter(({ body }) => body)
    .reverse();
  const place = (percent: number) => ({ '--at': percent }) as CSSProperties;
  return (
    <section
      id="work-path"
      aria-labelledby="work-path-heading"
      className="path hold mt-32 desk:mt-44 desk:[--hold-gap:6rem]"
    >
      <div className="hold-still">
        <div className="wrap desk:w-full">
          <h2
            id="work-path-heading"
            className="type-huge desk:text-[clamp(54px,min(8vw,15svh),132px)]"
          >
            {heading}
          </h2>

          <ol className="path-line relative mt-11 max-desk:pb-1 desk:mt-[2svh] desk:mr-[18px] desk:h-[max(248px,min(18vw,33svh))] min-[75rem]:h-[max(212px,min(18vw,33svh))]">
            <li aria-hidden="true" className="path-track">
              <span className="path-done" style={{ '--end': SOLID_END } as CSSProperties} />
              <span className="path-ahead" />
              <span className="path-head" />
            </li>
            {stops.map((stop, index) => {
              const last = index === stops.length - 1;
              return (
                <li key={stop.key} style={place(at[index]!)} className="path-stop">
                  <span aria-hidden="true" className="path-dot" />
                  <div
                    className={cn(
                      'path-words desk:absolute desk:w-max',
                      index % 2 ? 'desk:bottom-6' : 'desk:top-6',
                      last
                        ? 'desk:right-0 desk:max-w-[30vw] desk:text-right'
                        : 'desk:left-0 desk:max-w-[min(37vw,600px)]',
                    )}
                  >
                    <h3 className="type-title text-balance">{stop.title}</h3>
                    <p className="mt-1 type-body font-medium">{stop.org}</p>
                    <p className="type-body text-ink-soft tabular-nums">{stop.when}</p>
                    {stop.body ? (
                      <p className="mt-2 max-w-[36em] type-body text-ink-soft desk:hidden">
                        {stop.body}
                      </p>
                    ) : null}
                  </div>
                </li>
              );
            })}
            <li style={place(100)} className="path-stop path-next">
              <span aria-hidden="true" className="path-ask">
                ?
              </span>
              <p className="path-words type-title font-[650] desk:absolute desk:-right-[18px] desk:bottom-7 desk:w-max desk:text-[clamp(26px,min(2.8vw,5svh),44px)] desk:leading-none">
                {next}
              </p>
            </li>
          </ol>

          <ul className="mt-[4svh] grid grid-cols-2 border-t-[1.5px] border-line-strong pt-[4svh] max-desk:hidden">
            {jobs.map((job) => (
              <li
                key={job.key}
                className="pr-12 not-first:border-l-[1.5px] not-first:border-line-strong not-first:pr-0 not-first:pl-12"
              >
                <div style={place(job.at)} className="path-words">
                  <p className="text-[clamp(18px,1.4vw,22px)] leading-tight font-semibold tracking-[-0.02em]">
                    {job.title}
                  </p>
                  <p className="mt-2 max-w-[38em] text-[clamp(16px,min(1.2vw,2.5svh),19px)] leading-[1.46] text-ink-soft">
                    {job.body}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
