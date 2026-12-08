import type { ReactNode } from 'react';
import { ArrowUpRight, FileText } from 'lucide-react';
import type { Pages, Site } from '@/content';
import { isLiveHref } from '@/lib/links';
import { BackToTop } from './BackToTop';

type FooterLink = { label: string; href: string; icon: ReactNode };
const ICON = 'size-4 shrink-0';
type LinkLabels = Pages['ui']['links'];

/** Links shown in the footer, in order. Placeholders ("#") and a missing résumé are left out. */
export function elsewhereLinks(
  site: Site,
  labels: LinkLabels,
  resumeHref: string | null,
): FooterLink[] {
  // lucide has no brand icons: email and the outside profiles share the quiet arrow; the résumé is a file.
  const arrow = <ArrowUpRight aria-hidden="true" strokeWidth={1.75} className={ICON} />;
  const file = <FileText aria-hidden="true" strokeWidth={1.75} className={ICON} />;
  const links: { label: string; href: string | null | undefined; icon: ReactNode }[] = [
    { label: labels.email, href: site.links.email, icon: arrow },
    { label: labels.github, href: site.links.github, icon: arrow },
    { label: labels.linkedin, href: site.links.linkedin, icon: arrow },
    { label: labels.x, href: site.links.x, icon: arrow },
    { label: labels.resume, href: resumeHref, icon: file },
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
  /** Accessible name of the back-to-top button. */
  topLabel: string;
};

/**
 * The footer at the end of every page, one block on a grainy blue-and-orange gradient (ink tokens
 * in both themes). Top: a huge one-line "say hello" that is the email link, its letters swelling
 * and turning orange under the cursor. Under it: the links in a row. Bottom: © and the way back up.
 */
export function SiteFooter({
  site,
  labels,
  navLabel,
  resumeHref,
  line,
  topLabel,
}: SiteFooterProps) {
  const links = elsewhereLinks(site, labels, resumeHref);
  const year = new Date().getFullYear();
  // One line, one letter row (the per-letter hover); the space stays a fixed gap so it never breaks.
  const letters = (
    <span className="wordmark whitespace-nowrap">
      {Array.from(line).map((letter, index) => (
        <span key={index}>{letter === ' ' ? ' ' : letter}</span>
      ))}
    </span>
  );
  const lineClass = 'block type-wordmark text-ink no-underline';
  const lineStyle = { fontSize: 'min(400px, calc((100vw - 48px) / 3.6))', lineHeight: 0.86 };
  return (
    <footer data-theme="dark" className="relative isolate footer-art">
      <div className="flex flex-col gap-10 px-6 pt-14 pb-8 desk:gap-14 desk:px-10 desk:pt-20 desk:pb-12">
        {isLiveHref(site.links.email) ? (
          <a href={site.links.email} aria-label={line} className={lineClass} style={lineStyle}>
            {letters}
          </a>
        ) : (
          <p aria-label={line} className={lineClass} style={lineStyle}>
            {letters}
          </p>
        )}
        {links.length > 0 ? (
          <nav
            aria-label={navLabel}
            className="flex flex-col items-start desk:flex-row desk:flex-wrap desk:gap-x-10"
          >
            {links.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="inline-flex min-h-11 items-center gap-2 text-[20px] text-ink no-underline transition-colors duration-200 ease-out-soft hover:text-signal focus-visible:text-signal"
              >
                {link.label}
                {link.icon}
              </a>
            ))}
          </nav>
        ) : null}
      </div>
      <div className="flex items-center justify-between gap-4 px-6 pb-6 desk:px-10">
        <p className="text-[13px] text-ink">
          © {year} {site.name.accent} {site.name.rest}
        </p>
        <BackToTop label={topLabel} />
      </div>
    </footer>
  );
}
