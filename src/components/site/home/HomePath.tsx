import { Cell, Section } from '@/components/ui';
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
 * The path so far, on paper: the timeline across the full width (it stacks on phones), under the
 * same underlined label as the projects and off-the-clock headings.
 */
export function HomePath({ heading, education, work, copy }: HomePathProps) {
  return (
    <Section aria-labelledby="home-path" className="reveal">
      <Cell pad="none" className={HOME_PAD}>
        <h2 id="home-path" className="mb-10 w-fit border-b-2 border-signal pb-1.5 label text-ink">
          {heading}
        </h2>
        <HomeTimeline education={education} work={work} copy={copy} />
      </Cell>
    </Section>
  );
}
