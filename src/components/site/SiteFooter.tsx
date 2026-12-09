import type { ReactNode } from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { Pages, Site } from '@/content';
import { isLiveHref } from '@/lib/links';
import { BackToTop } from './BackToTop';
import { FooterPageLink } from './FooterPageLink';
import { fillTemplate } from '@/lib/room/template';
import { HelloLine } from './HelloLine';

type FooterLink = { label: string; href: string; icon: ReactNode };
const ICON = 'size-4 shrink-0';
type LinkLabels = Pages['ui']['links'];

/** Links shown in the footer, in order. Placeholders ("#") and a missing resume are left out. */
export function elsewhereLinks(
  site: Site,
  labels: LinkLabels,
  resumeHref: string | null,
): FooterLink[] {
  // lucide has no brand icons: every link shares the quiet arrow.
  const arrow = <ArrowUpRight aria-hidden="true" strokeWidth={1.75} className={ICON} />;
  const links: { label: string; href: string | null | undefined; icon: ReactNode }[] = [
    { label: labels.email, href: site.links.email, icon: arrow },
    { label: labels.resume, href: resumeHref, icon: arrow },
    { label: labels.github, href: site.links.github, icon: arrow },
    { label: labels.linkedin, href: site.links.linkedin, icon: arrow },
    { label: labels.x, href: site.links.x, icon: arrow },
  ];
  return links.filter((link): link is FooterLink => isLiveHref(link.href));
}

type SiteFooterProps = {
  site: Site;
  labels: LinkLabels;
  /** Accessible name of the links nav. */
  navLabel: string;
  resumeHref: string | null;
  /** The big line (links to the email). */
  line: string;
  /** "Hello" in other languages, played before the line the first time it is seen. */
  greetings: { text: string; lang: string }[];
  /** The page links row: nav label and the three names. */
  pages: Pages['ui']['footer']['pages'];
  /** Accessible name of the back-to-top button. */
  topLabel: string;
  /** "Designed and built by {name}". */
  credit: string;
};

/**
 * The footer at the end of every page, one block on a grainy blue-and-orange gradient (ink tokens
 * in both themes). Left: a huge "say hello" that is the email link (hello in ten languages
 * first, the first time it is seen; letters swell and turn orange under the cursor). Right: the
 * links in one column, centred on the line's height. Bottom: the credit line with ©, and the way
 * back up.
 */
export function SiteFooter({
  site,
  labels,
  navLabel,
  resumeHref,
  line,
  greetings,
  pages,
  topLabel,
  credit,
}: SiteFooterProps) {
  const links = elsewhereLinks(site, labels, resumeHref);
  const year = new Date().getFullYear();
  const lineClass = 'type-wordmark text-ink no-underline';
  const lineStyle = { fontSize: 'clamp(100px, 15.5vw, 236px)', lineHeight: 0.86 };
  return (
    <footer data-theme="dark" className="relative isolate footer-art">
      <div className="grid gap-12 px-6 pt-14 pb-8 desk:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] desk:gap-10 desk:px-10 desk:pt-20 desk:pb-12">
        <HelloLine
          line={line}
          greetings={greetings}
          href={isLiveHref(site.links.email) ? site.links.email : null}
          className={lineClass}
          style={lineStyle}
        />
        {links.length > 0 ? (
          <nav
            aria-label={navLabel}
            className="flex flex-col items-start desk:items-end desk:self-center"
          >
            {links.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="inline-flex min-h-11 items-center gap-2 text-[24px] text-ink no-underline transition-colors duration-200 ease-out-soft hover:text-signal focus-visible:text-signal"
              >
                {link.label}
                {link.icon}
              </a>
            ))}
          </nav>
        ) : null}
      </div>
      <nav
        aria-label={pages.label}
        className="flex flex-wrap items-center gap-x-6 px-6 pb-3 desk:px-10"
      >
        {(
          [
            ['/', pages.work],
            ['/life', pages.life],
            ['/now', pages.now],
          ] as const
        ).map(([href, label]) => (
          <FooterPageLink
            key={href}
            href={href}
            className="inline-flex min-h-11 items-center text-[15px] text-ink no-underline transition-colors duration-200 ease-out-soft hover:text-signal focus-visible:text-signal"
          >
            {label}
          </FooterPageLink>
        ))}
      </nav>
      <div className="flex items-center justify-between gap-4 px-6 pb-6 desk:px-10">
        <p className="flex flex-col gap-1 text-[13px] text-ink desk:flex-row desk:gap-3">
          <span>{fillTemplate(credit, { name: `${site.name.rest} ${site.name.accent}` })}</span>
          <span className="text-ink-soft">© {year}</span>
        </p>
        <BackToTop label={topLabel} />
      </div>
    </footer>
  );
}
