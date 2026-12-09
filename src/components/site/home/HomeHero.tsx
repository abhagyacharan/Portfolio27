import type { ReactNode } from 'react';
import { Section } from '@/components/ui';
import type { Site } from '@/content';
import { cn } from '@/lib/cn';
import { isLiveHref } from '@/lib/links';
import { AccentTitle } from '../AccentTitle';

export type HeroLink = {
  href: string;
  label: string;
  /** The underline's colour: blue (field), orange (signal) or the quiet rule colour. */
  tone: 'field' | 'signal' | 'quiet';
};

type HomeHeroProps = {
  site: Site;
  /** Email me · Résumé · GitHub · LinkedIn, in that order; placeholder hrefs are left out. */
  links: HeroLink[];
  className?: string;
};

// Plain links: a coloured underline and the pointer, nothing that moves on hover.
const textLink =
  'inline-flex min-h-11 cursor-pointer items-center text-base text-ink underline decoration-2 underline-offset-[5px]';

const TONE = {
  field: 'decoration-field',
  signal: 'decoration-signal',
  quiet: 'decoration-line-strong',
} as const;

function TextLink({
  href,
  tone,
  children,
}: {
  href: string;
  tone: HeroLink['tone'];
  children: ReactNode;
}) {
  return (
    <a href={href} className={cn(textLink, TONE[tone])}>
      {children}
    </a>
  );
}

/**
 * Work's first block, on paper: who I am (name, role, the intro paragraph) and the links. The name
 * fills left to right on load through a band of orange and blue (ink under reduced motion).
 */
export function HomeHero({ site, links, className }: HomeHeroProps) {
  const live = links.filter((link) => isLiveHref(link.href));
  return (
    <Section as="header" marks className={className}>
      <div className="flex flex-1 flex-col px-6 pt-10 pb-12 desk:justify-center desk:px-10 desk:pt-12 desk:pb-16">
        {/* Fills left to right on load: a band of orange and blue sweeps through, ink is left. */}
        <h1 className="fill-title fill-spectrum type-display-xl">
          <AccentTitle
            title={{ before: '', accent: site.name.accent, after: ` ${site.name.rest}` }}
          />
        </h1>
        <p className="mt-6 max-w-[46ch] type-lede text-ink">{site.role}</p>
        <p className="mt-4 max-w-[58ch] type-body text-ink-soft">{site.about}</p>
        {live.length > 0 ? (
          <ul className="mt-8 flex flex-wrap items-center gap-x-8">
            {live.map((link) => (
              <li key={link.label}>
                <TextLink href={link.href} tone={link.tone}>
                  {link.label}
                </TextLink>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </Section>
  );
}
