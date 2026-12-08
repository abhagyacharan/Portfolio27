import { Field, Section, SectionHeading } from '@/components/ui';
import { Mdx } from '@/content/Mdx';
import { HOME_MEASURE, HOME_PAD } from './HomeSection';

/** The story on the page's one blue field. */
export function HomeAbout({ heading, source }: { heading: string; source: string }) {
  return (
    <Section aria-labelledby="home-about" className="reveal">
      <Field pad="none" className={HOME_PAD}>
        <div className={HOME_MEASURE}>
          <SectionHeading id="home-about" className="mb-5">
            {heading}
          </SectionHeading>
          <Mdx source={source} />
        </div>
      </Field>
    </Section>
  );
}
