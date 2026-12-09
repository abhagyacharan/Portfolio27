import { Field, Section, SectionHeading } from '@/components/ui';
import type { Site } from '@/content';
import { HomeTimeline } from './HomeTimeline';
import { HOME_PAD } from './HomeSection';

type HomePathProps = {
  heading: string;
  education: Site['education'];
  work: Site['work'];
  copy: { next: string; present: string };
};

/**
 * The path so far on the blue field (softly grained): the timeline across the full width (it
 * stacks on phones).
 */
export function HomePath({ heading, education, work, copy }: HomePathProps) {
  return (
    <Section aria-labelledby="home-path" className="reveal">
      <Field pad="none" className={HOME_PAD}>
        <SectionHeading id="home-path" className="mb-8">
          {heading}
        </SectionHeading>
        <HomeTimeline education={education} work={work} copy={copy} />
      </Field>
    </Section>
  );
}
