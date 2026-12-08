import type { ReactNode } from 'react';
import { Field, Section, SectionHeading } from '@/components/ui';
import { Mdx } from '@/content/Mdx';
import type { Site } from '@/content';
import { isLiveHref } from '@/lib/links';
import { HomeTimeline } from './HomeTimeline';
import { HOME_MEASURE, HOME_PAD } from './HomeSection';

type HomeAboutProps = {
  heading: string;
  source: string;
  education: Site['education'];
  work: Site['work'];
  timeline: { heading: string; next: string; present: string };
  contact: { href: string; label: string };
  /** The résumé link, or null when there is none. */
  resume: { href: string; label: string } | null;
};

const textLink =
  'inline-flex min-h-11 cursor-pointer items-center text-base text-ink underline decoration-[1.5px] underline-offset-4 transition-[text-decoration-thickness] duration-[250ms] ease-out-soft hover:decoration-[3px] focus-visible:decoration-[3px]';

function TextLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} className={textLink}>
      {children}
    </a>
  );
}

/** The story on the page's one blue field: prose, the path so far, then two plain links. */
export function HomeAbout({
  heading,
  source,
  education,
  work,
  timeline,
  contact,
  resume,
}: HomeAboutProps) {
  return (
    <Section aria-labelledby="home-about" className="reveal">
      <Field pad="none" className={HOME_PAD}>
        <div className={HOME_MEASURE}>
          <SectionHeading id="home-about" className="mb-5">
            {heading}
          </SectionHeading>
          <Mdx source={source} />
        </div>
        <div className="mt-10">
          <SectionHeading as="h3" className="mb-6">
            {timeline.heading}
          </SectionHeading>
          <HomeTimeline
            education={education}
            work={work}
            copy={{ next: timeline.next, present: timeline.present }}
          />
        </div>
        <div className={`${HOME_MEASURE} mt-8 flex flex-wrap items-center gap-x-8`}>
          {isLiveHref(contact.href) ? (
            <TextLink href={contact.href}>{contact.label}</TextLink>
          ) : null}
          {resume ? <TextLink href={resume.href}>{resume.label}</TextLink> : null}
        </div>
      </Field>
    </Section>
  );
}
