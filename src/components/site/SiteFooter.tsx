import type { ReactNode } from 'react';
import { ArrowUpRight, FileText, Mail } from 'lucide-react';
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
  // lucide has no brand icons: outside profiles share the quiet arrow, email and résumé get their own.
  const mail = <Mail aria-hidden="true" strokeWidth={1.75} className={ICON} />;
  const arrow = <ArrowUpRight aria-hidden="true" strokeWidth={1.75} className={ICON} />;
  const file = <FileText aria-hidden="true" strokeWidth={1.75} className={ICON} />;
  const links: { label: string; href: string | null | undefined; icon: ReactNode }[] = [
    { label: labels.email, href: site.links.email, icon: mail },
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
 * in both themes). Left: a huge "say hello" line that is the email link, its letters swelling and
 * turning orange under the cursor. Right: the links in one column. Bottom: © and the way back up.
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
  // A space is an empty span of word-space width (Bricolage has no no-break space glyph, and a
  // plain space collapses inside the flex row).
  const letters = Array.from(line).map((letter, index) =>
    letter === ' ' ? (
      <span key={index} className="inline-block w-[0.25em] whitespace-pre" aria-hidden="true">
        {' '}
      </span>
    ) : (
      <span key={index}>{letter}</span>
    ),
  );
  const lineClass = 'wordmark flex-wrap type-wordmark text-ink no-underline';
  const lineStyle = { fontSize: 'clamp(52px, 8.6vw, 116px)', lineHeight: 0.95 };
  return (
    <footer data-theme="dark" className="relative isolate footer-art">
      <div className="grid gap-12 px-6 pt-14 pb-8 desk:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] desk:gap-10 desk:px-10 desk:pt-24 desk:pb-10">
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
          <nav aria-label={navLabel} className="flex flex-col items-start desk:items-end">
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
