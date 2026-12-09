import type { ReactNode } from 'react';
import { MapPin } from 'lucide-react';
import { Section } from '@/components/ui';
import type { Site } from '@/content';
import { Mdx } from '@/content/Mdx';
import { cn } from '@/lib/cn';
import { isLiveHref } from '@/lib/links';
import { AccentTitle } from '../AccentTitle';
import { StackList } from '../StackList';

type HomeHeroProps = {
  site: Site;
  /** sr-only name of the about region ("About"). */
  aboutHeading: string;
  /** sr-only name of the stack list ("Tech stack"). */
  stackHeading: string;
  /** content/about.mdx. */
  aboutSource: string;
  contact: { href: string; label: string };
  /** The résumé link, or null when there is none. */
  resume: { href: string; label: string } | null;
  className?: string;
};

const textLink =
  'inline-flex min-h-11 cursor-pointer items-center text-base text-ink underline decoration-2 underline-offset-[5px] transition-[text-decoration-thickness] duration-[250ms] ease-out-soft hover:decoration-[4px] focus-visible:decoration-[4px]';

function TextLink({
  href,
  tone,
  children,
}: {
  href: string;
  /** The underline's colour: blue (field) or orange (signal). */
  tone: 'field' | 'signal';
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      className={cn(textLink, tone === 'field' ? 'decoration-field' : 'decoration-signal')}
    >
      {children}
    </a>
  );
}

/**
 * Home's first block, on paper: who I am and the story, as one piece. The name, role and place
 * on top, the about text with its two links under them (centred in the first screen on desktop).
 * Under the about text, the tech stack in groups. The contact link is underlined blue, the résumé
 * orange.
 */
export function HomeHero({
  site,
  aboutHeading,
  stackHeading,
  aboutSource,
  contact,
  resume,
  className,
}: HomeHeroProps) {
  return (
    <Section as="header" marks className={className}>
      <div className="flex flex-1 flex-col gap-y-10 px-6 pt-12 pb-12 desk:justify-center desk:gap-y-12 desk:px-10 desk:pt-16 desk:pb-16">
        <div>
          <h1 className="type-display-xl">
            <AccentTitle
              title={{ before: '', accent: site.name.accent, after: ` ${site.name.rest}` }}
              rise
            />
          </h1>
          <p className="mt-6 max-w-[32ch] type-lede text-ink-soft">{site.role}</p>
          <p className="mt-4 inline-flex items-center gap-1.5 label">
            <MapPin aria-hidden="true" strokeWidth={1.75} className="size-3.5" />
            {site.location}
          </p>
        </div>

        <section aria-labelledby="home-about">
          <h2 id="home-about" className="sr-only">
            {aboutHeading}
          </h2>
          <div className="max-w-[46ch] text-ink-soft [&_p:last-child]:mb-0">
            <Mdx source={aboutSource} />
          </div>
          {site.stack.length > 0 ? (
            <>
              <h3 className="sr-only">{stackHeading}</h3>
              <StackList stack={site.stack} variant="rows" className="mt-8 max-w-[640px]" />
            </>
          ) : null}
          <div className="mt-8 flex flex-wrap items-center gap-x-8">
            {isLiveHref(contact.href) ? (
              <TextLink href={contact.href} tone="field">
                {contact.label}
              </TextLink>
            ) : null}
            {resume ? (
              <TextLink href={resume.href} tone="signal">
                {resume.label}
              </TextLink>
            ) : null}
          </div>
        </section>
      </div>
    </Section>
  );
}
