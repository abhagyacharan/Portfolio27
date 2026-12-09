import type { ReactNode } from 'react';
import { MapPin } from 'lucide-react';
import { Section } from '@/components/ui';
import type { Site } from '@/content';
import { cn } from '@/lib/cn';
import { isLiveHref } from '@/lib/links';
import { AccentTitle } from '../AccentTitle';
import { StackList } from '../StackList';

type HomeHeroProps = {
  site: Site;
  /** sr-only name of the about region ("About"). */
  aboutHeading: string;
  /** The stack list's label ("Tools I use"). */
  stackHeading: string;
  contact: { href: string; label: string };
  /** The resume link, or null when there is none. */
  resume: { href: string; label: string } | null;
  className?: string;
};

// Plain links: a coloured underline and the pointer, nothing that moves on hover.
const textLink =
  'inline-flex min-h-11 cursor-pointer items-center text-base text-ink underline decoration-2 underline-offset-[5px]';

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
 * Home's first block, on paper: who I am (name, role, place), then the tools I use in groups and
 * the two links. The name fills left to right on load through a band of orange and blue. The
 * contact link is underlined blue, the resume orange.
 */
export function HomeHero({
  site,
  aboutHeading,
  stackHeading,
  contact,
  resume,
  className,
}: HomeHeroProps) {
  return (
    <Section as="header" marks className={className}>
      <div className="flex flex-1 flex-col gap-y-12 px-6 pt-10 pb-4 desk:justify-center desk:gap-y-13 desk:px-10 desk:pt-12 desk:pb-5 desk:[@media(max-height:960px)]:gap-y-10 desk:[@media(max-height:960px)]:pt-7 desk:[@media(max-height:960px)]:pb-2">
        <div>
          {/* Fills left to right on load: a band of orange and blue sweeps through, ink is left. */}
          <h1 className="fill-title fill-spectrum type-display-xl">
            <AccentTitle
              title={{ before: '', accent: site.name.accent, after: ` ${site.name.rest}` }}
            />
          </h1>
          <p className="mt-5 max-w-[46ch] type-lede text-ink-soft">
            {site.role}
            {site.bio ? ` ${site.bio}` : null}
          </p>
          <p className="mt-4 inline-flex items-center gap-1.5 label">
            <MapPin aria-hidden="true" strokeWidth={1.75} className="size-3.5" />
            {site.location}
          </p>
        </div>

        <section aria-labelledby="home-about">
          <h2 id="home-about" className="sr-only">
            {aboutHeading}
          </h2>
          {site.stack.length > 0 ? (
            <>
              <h3 className="mb-4 w-fit border-b-2 border-signal pb-1.5 label text-ink">
                {stackHeading}
              </h3>
              <StackList stack={site.stack} variant="rows" className="max-w-[640px]" />
            </>
          ) : null}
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
