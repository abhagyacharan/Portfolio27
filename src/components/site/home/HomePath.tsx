import { Field, Section } from '@/components/ui';
import type { Site } from '@/content';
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
 * stacks on phones). Its heading matches the other Work sections.
 */
export function HomePath({ heading, education, work, copy }: HomePathProps) {
  return (
    <Section aria-labelledby="home-path" className="reveal">
      <Field pad="none" className="px-6 pt-10 pb-10 desk:px-10 desk:pt-14 desk:pb-11">
        <h2 id="home-path" className={cn(HOME_HEADING, 'mb-6')}>
          {heading}
        </h2>
        <HomeTimeline education={education} work={work} copy={copy} />
      </Field>
    </Section>
  );
}
