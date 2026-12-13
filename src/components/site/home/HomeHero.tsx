import type { ReactNode } from 'react';
import { Section } from '@/components/ui';
import type { Site } from '@/content';
import { cn } from '@/lib/cn';
import { isLiveHref } from '@/lib/links';
import { AccentTitle } from '../AccentTitle';
import { MarkedText } from '../MarkedText';
import { countMarks } from '@/lib/marks';
import { SocialIcon, type SocialName } from '../SocialIcon';

export type HeroLink = {
  href: string;
  label: string;
  /** The underline's colour: blue (field), orange (signal) or the quiet rule colour. */
  tone: 'field' | 'signal' | 'quiet';
};

export type HeroSocial = { href: string; label: string; icon: SocialName };

type HomeHeroProps = {
  site: Site;
  /** Email me · Resume, as underlined words; placeholder hrefs are left out. */
  links: HeroLink[];
  /** GitHub, LinkedIn, X as their marks, no underline; the name is the accessible label. */
  socials: HeroSocial[];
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
export function HomeHero({ site, links, socials, className }: HomeHeroProps) {
  const live = links.filter((link) => isLiveHref(link.href));
  const liveSocials = socials.filter((social) => isLiveHref(social.href));
  // The intro is a few short paragraphs, split on blank lines in site.json. `*word*` and `_word_`
  // in it are underlined by hand (MarkedText); `before` numbers the marks so they draw one after
  // another down the intro.
  const paragraphs = site.about.split(/\n\s*\n/);
  const before = paragraphs.map((_, i) =>
    paragraphs.slice(0, i).reduce((sum, text) => sum + countMarks(text), 0),
  );
  return (
    <Section as="header" marks className={className}>
      <div className="flex flex-1 flex-col px-6 pt-10 pb-12 desk:justify-center desk:px-10 desk:pt-12 desk:pb-16">
        {/* Fills left to right on load: a band of orange and blue sweeps through, ink is left. */}
        <h1 className="fill-title fill-spectrum type-display-xl">
          {/* The rest of the name never splits: when the whole name can't fit on one line (phones),
              it breaks after the first name, "Bhagya Charan" together on the second line. */}
          <AccentTitle title={{ before: '', accent: site.name.accent, after: '' }} />{' '}
          <span className="whitespace-nowrap">{site.name.rest}</span>
        </h1>
        <p className="mt-[18px] max-w-[46ch] type-lede text-ink">{site.role}</p>
        <div className="mt-6 flex max-w-[60ch] flex-col gap-4 type-body text-ink-soft desk:text-[19px] desk:leading-[1.55]">
          {paragraphs.map((paragraph, i) => (
            <p key={paragraph.slice(0, 24)}>
              <MarkedText text={paragraph} first={before[i]} />
            </p>
          ))}
        </div>
        {live.length + liveSocials.length > 0 ? (
          // One even gap between every item. Each icon keeps a 44px tap target, pulled in by 12px
          // on each side (-mx-3) so the gap is measured from the mark itself, like the words.
          <ul className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2">
            {live.map((link) => (
              <li key={link.label}>
                <TextLink href={link.href} tone={link.tone}>
                  {link.label}
                </TextLink>
              </li>
            ))}
            {liveSocials.map((social) => (
              <li key={social.icon} className="flex">
                <a
                  href={social.href}
                  aria-label={social.label}
                  title={social.label}
                  className="-mx-3 grid size-11 place-items-center text-ink transition-colors duration-200 hover:text-signal focus-visible:text-signal"
                >
                  <SocialIcon name={social.icon} className="size-5" />
                </a>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </Section>
  );
}
