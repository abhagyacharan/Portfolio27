import type { ReactNode } from 'react';
import { MapPin } from 'lucide-react';
import { Section } from '@/components/ui';
import type { Site } from '@/content';
import { Mdx } from '@/content/Mdx';
import { isLiveHref } from '@/lib/links';
import { RoomPrompt } from '@/room/RoomPrompt';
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
  room: { label: string; note: string };
};

const textLink =
  'inline-flex min-h-11 cursor-pointer items-center text-base text-ink underline decoration-[1.5px] underline-offset-4 transition-[text-decoration-thickness,text-decoration-color] duration-[250ms] ease-out-soft hover:decoration-signal hover:decoration-[3px] focus-visible:decoration-[3px]';

function TextLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} className={textLink}>
      {children}
    </a>
  );
}

/**
 * Home's first screen, two halves of one idea. Left: who I am (name, role, place) at the top and
 * the story with two plain links at the bottom, on paper. Right: the room itself, large; clicking
 * it zooms that very picture to the full screen. On desktop it fills the window under the header;
 * on phones it stacks name, room, story, so the room is still on the first screen.
 */
export function HomeHero({
  site,
  aboutHeading,
  aboutSource,
  contact,
  resume,
  room,
}: HomeHeroProps) {
  return (
    <Section as="header" marks>
      <div className="grid grid-cols-1 desk:min-h-[calc(100svh-64px)] desk:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] desk:grid-rows-[1fr_auto]">
        {/* Who: the page's one big line. */}
        <div className="px-6 pt-12 pb-10 desk:col-start-1 desk:row-start-1 desk:px-10 desk:pt-20">
          <h1 className="type-display-xl">
            <AccentTitle
              title={{ before: '', accent: site.name.accent, after: ` ${site.name.rest}` }}
              rise
            />
          </h1>
          <p className="mt-6 max-w-[30ch] type-lede text-ink-soft">{site.role}</p>
          <p className="mt-4 inline-flex items-center gap-1.5 label">
            <MapPin aria-hidden="true" strokeWidth={1.75} className="size-3.5" />
            {site.location}
          </p>
        </div>

        {/* The room, beside it on desktop, between name and story on phones. */}
        <div className="flex min-h-0 rule-b rule-t desk:col-start-2 desk:row-span-2 desk:row-start-1 desk:rule-l desk:[--rule-b:none] desk:[--rule-t:none]">
          <RoomPrompt label={room.label} note={room.note} />
        </div>

        {/* The story, at the foot of the left half. */}
        <section
          aria-labelledby="home-about"
          className="px-6 py-10 desk:col-start-1 desk:row-start-2 desk:px-10 desk:pb-14"
        >
          <h2 id="home-about" className="sr-only">
            {aboutHeading}
          </h2>
          <div className="max-w-[46ch] text-ink-soft [&_p:last-child]:mb-0">
            <Mdx source={aboutSource} />
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-x-8">
            {isLiveHref(contact.href) ? (
              <TextLink href={contact.href}>{contact.label}</TextLink>
            ) : null}
            {resume ? <TextLink href={resume.href}>{resume.label}</TextLink> : null}
          </div>
        </section>
      </div>
    </Section>
  );
}
