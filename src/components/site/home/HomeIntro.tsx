import { ArrowUpRight, Download, MapPin } from 'lucide-react';
import { Button, Cell, PillLink } from '@/components/ui';
import type { Site } from '@/content';
import { AccentTitle } from '../AccentTitle';

type Action = { label: string; href: string };

type HomeIntroProps = {
  site: Site;
  statusPrefix: string;
  status: string;
  /** "Get in touch" (mailto), or null while there is no email. */
  contact: Action | null;
  /** The résumé PDF, or null while there is no file. */
  resume: Action | null;
  /** Live profile links only (placeholders already left out). */
  profiles: Action[];
};

/**
 * The first cell of the home column: name, role, location, the live status pill and the ways to
 * get in touch, so a recruiter has all of it in the first screen.
 */
export function HomeIntro({
  site,
  statusPrefix,
  status,
  contact,
  resume,
  profiles,
}: HomeIntroProps) {
  const hasActions = contact || resume || profiles.length > 0;
  return (
    <Cell as="header" className="desk:pt-10">
      <h1 className="text-[clamp(44px,4.6vw,64px)] leading-[0.92] font-[560] tracking-[-0.05em] [--opsz:96]">
        <AccentTitle
          title={{ before: '', accent: site.name.accent, after: ` ${site.name.rest}` }}
          rise
        />
      </h1>
      <p className="mt-5 type-lede text-ink-soft">{site.role}</p>
      <p className="mt-3 inline-flex items-center gap-1.5 label">
        <MapPin aria-hidden="true" strokeWidth={1.75} className="size-3.5" />
        {site.location}
      </p>
      <p className="mt-6 flex w-fit items-center gap-[9px] rounded-pill border border-line py-2 pr-4 pl-3.5 text-sm leading-snug text-ink">
        <span aria-hidden="true" className="status-pulse" />
        <span>
          <span className="text-muted">{statusPrefix}</span> {status}
        </span>
      </p>
      {hasActions ? (
        <div className="mt-7 flex flex-wrap items-center gap-x-2 gap-y-2.5">
          {contact ? (
            <PillLink href={contact.href} variant="solid">
              {contact.label}
            </PillLink>
          ) : null}
          {resume ? (
            <PillLink href={resume.href}>
              {resume.label}
              <Download aria-hidden="true" strokeWidth={1.75} />
            </PillLink>
          ) : null}
          {profiles.map((link) => (
            <Button key={link.label} asChild variant="link" size="sm" className="px-1.5">
              <a href={link.href}>
                {link.label}
                <ArrowUpRight aria-hidden="true" strokeWidth={1.75} />
              </a>
            </Button>
          ))}
        </div>
      ) : null}
    </Cell>
  );
}
