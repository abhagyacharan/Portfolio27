import { Field, Section } from '@/components/ui';
import type { Site } from '@/content';
import { formatRange } from '@/lib/dates';
import { cn } from '@/lib/cn';
import { HOME_HEADING } from './HomeSection';
import { HomeTimeline } from './HomeTimeline';

type HomePathProps = {
  heading: string;
  education: Site['education'];
  work: Site['work'];
  copy: { next: string; present: string };
};

/**
 * The path so far on the blue field (softly grained): the timeline across the full width (it
 * stacks on phones), then each job with what I do there, side by side on desktop. Its heading
 * matches the other Work sections.
 */
export function HomePath({ heading, education, work, copy }: HomePathProps) {
  return (
    <Section aria-labelledby="home-path" className="reveal">
      <Field pad="none" className="px-6 pt-10 pb-10 desk:px-10 desk:pt-14 desk:pb-11">
        <h2 id="home-path" className={cn(HOME_HEADING, 'mb-6')}>
          {heading}
        </h2>
        <HomeTimeline education={education} work={work} copy={copy} />
        {work.length > 0 ? (
          // Newest first, like a CV: what I do now leads.
          <ul className="divide-rule-y mt-4 grid list-none grid-cols-1 rule-t pt-8 desk:divide-rule-x desk:mt-10 desk:grid-cols-2 desk:pt-10 desk:[&>li]:pr-10 [&>li+li]:mt-8 [&>li+li]:pt-8 desk:[&>li+li]:mt-0 desk:[&>li+li]:pt-0 desk:[&>li+li]:pl-10">
            {[...work].reverse().map((job) => (
              <li key={`${job.org}-${job.start}`} className="flex max-w-[60ch] flex-col gap-2">
                <h3 className="text-base leading-snug font-semibold tracking-[-0.02em] desk:text-lg">
                  {job.role}
                  <span className="font-normal">, {job.org}</span>
                </h3>
                <span className="label">{formatRange(job.start, job.end, copy.present)}</span>
                <p className="mt-1 type-body">{job.summary}</p>
              </li>
            ))}
          </ul>
        ) : null}
      </Field>
    </Section>
  );
}
