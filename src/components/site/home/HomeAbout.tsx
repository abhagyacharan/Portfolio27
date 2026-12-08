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

/** A little tighter than the other home blocks, so name, about and the room card share a screen. */
const ABOUT_PAD = 'px-6 py-9 desk:px-10 desk:py-10';

/** The first of home's two blue fields: the story and two plain links (contact, résumé). */
export function HomeAbout({ heading, source, contact, resume }: HomeAboutProps) {
  return (
    <Section aria-labelledby="home-about" className="reveal">
      <Field pad="none" className={ABOUT_PAD}>
        <div className={HOME_MEASURE}>
          <SectionHeading id="home-about" className="mb-5">
            {heading}
          </SectionHeading>
          <Mdx source={source} />
          <div className="mt-8 flex flex-wrap items-center gap-x-8">
            {isLiveHref(contact.href) ? (
              <TextLink href={contact.href}>{contact.label}</TextLink>
            ) : null}
            {resume ? <TextLink href={resume.href}>{resume.label}</TextLink> : null}
          </div>
        </div>
      </Field>
    </Section>
  );
}

type HomePathProps = {
  heading: string;
  education: Site['education'];
  work: Site['work'];
  copy: { next: string; present: string };
};

/** The path so far, on home's second blue field: the timeline across the full width (it stacks on phones). */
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
