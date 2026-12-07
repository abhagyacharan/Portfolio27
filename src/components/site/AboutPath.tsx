import { Field, Section } from '@/components/ui';
import type { Site } from '@/content';
import { cn } from '@/lib/cn';
import { formatRange } from '@/lib/dates';

type Stop = {
  key: string;
  start: string;
  dates: string;
  kind: string;
  title: string;
  note: string;
};

type AboutPathProps = {
  heading: string;
  labels: { work: string; education: string };
  work: Site['work'];
  education: Site['education'];
};

/** Work and education from site.json as one list of stops, oldest first. */
function pathStops({ labels, work, education }: Omit<AboutPathProps, 'heading'>): Stop[] {
  const stops: Stop[] = [
    ...work.map((job) => ({
      key: `${job.org}-${job.start}`,
      start: job.start,
      dates: formatRange(job.start, job.end),
      kind: labels.work,
      title: `${job.role} · ${job.org}`,
      note: job.summary,
    })),
    ...education.map((school) => ({
      key: `${school.school}-${school.start}`,
      start: school.start,
      dates: formatRange(school.start, school.end),
      kind: labels.education,
      title: school.degree,
      note: `${school.school}, ${school.place}`,
    })),
  ];
  return stops.sort((a, b) => a.start.localeCompare(b.start));
}

/**
 * The About page's path as Signal's Timeline, on the page's blue field: stops on a rail that
 * draws itself as it scrolls in, horizontal on desktop and vertical on phones. The latest stop is
 * the key one (filled node).
 */
export function AboutPath({ heading, ...rest }: AboutPathProps) {
  const stops = pathStops(rest);
  if (stops.length === 0) return null;
  return (
    <Section aria-labelledby="path-heading" className="reveal">
      <Field pad="lg" className="desk:pb-14">
        <h2 id="path-heading" className="type-headline">
          {heading}
        </h2>
        <div className="relative mt-10 desk:mt-14">
          <span
            aria-hidden="true"
            className="absolute top-1.5 bottom-1.5 left-[7px] w-0.5 draw-rail bg-ink desk:top-2.5 desk:right-0 desk:bottom-auto desk:left-0 desk:h-0.5 desk:w-auto"
          />
          <ol className="grid grid-cols-1 gap-9 pl-9 desk:grid-cols-[repeat(auto-fit,minmax(150px,1fr))] desk:gap-6 desk:pt-11 desk:pl-0">
            {stops.map((stop, index) => (
              <li key={stop.key} className="relative flex max-w-[42ch] flex-col gap-2">
                <span
                  aria-hidden="true"
                  className={cn(
                    'absolute top-1 -left-9 size-4 rounded-pill border-2 desk:-top-[41px] desk:left-0',
                    index === stops.length - 1 ? 'border-signal bg-signal' : 'border-ink bg-bg',
                  )}
                />
                <span className="label">
                  {stop.dates} · {stop.kind}
                </span>
                <b className="type-title font-semibold">{stop.title}</b>
                <p className="type-body-s text-muted">{stop.note}</p>
              </li>
            ))}
          </ol>
        </div>
      </Field>
    </Section>
  );
}
