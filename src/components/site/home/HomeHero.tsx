import type { ReactNode } from 'react';
import { MapPin } from 'lucide-react';
import { Section } from '@/components/ui';
import type { Site } from '@/content';
import { Mdx } from '@/content/Mdx';
import { cn } from '@/lib/cn';
import { isLiveHref } from '@/lib/links';
import { AccentTitle } from '../AccentTitle';

type HomeHeroProps = {
  site: Site;
  /** sr-only name of the about region ("About"). */
  aboutHeading: string;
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
 * Home's first block, on paper: who I am and the story, as one piece. On desktop the name, role
 * and place sit on the left and the about text with its two links on the right, bottom-aligned
 * and centred in the first screen; on phones they stack. The contact link is underlined blue, the
 * résumé orange.
 */
export function HomeHero({
  site,
  aboutHeading,
  aboutSource,
  contact,
  resume,
  className,
}: HomeHeroProps) {
  return (
    <Section as="header" marks className={className}>
      <div className="grid flex-1 grid-cols-1 gap-y-10 px-6 pt-12 pb-12 desk:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] desk:content-center desk:items-end desk:gap-x-16 desk:px-10 desk:pt-20 desk:pb-16">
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
          <div className="mt-6 flex flex-wrap items-center gap-x-8">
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
