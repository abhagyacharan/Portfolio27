import type { ReactNode } from 'react';
import { ArrowUpRight, FileText, Mail } from 'lucide-react';
import type { Pages, Site } from '@/content';
import { isLiveHref } from '@/lib/links';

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
};

/**
 * The ink footer at the end of every subpage: one row of links and the year, then the giant
 * decorative `Aela.` (aria-hidden; the real name is in the page's h1 and the brand link).
 */
export function SiteFooter({ site, labels, navLabel, resumeHref }: SiteFooterProps) {
  const links = elsewhereLinks(site, labels, resumeHref);
  const year = new Date().getFullYear();
  return (
    <footer data-theme="dark" className="relative bleed">
      <div className="rule-x">
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-2 px-6 py-4 rule-b desk:px-10">
          {links.length > 0 ? (
            <nav aria-label={navLabel} className="flex flex-wrap gap-x-6">
              {links.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  className="inline-flex min-h-11 items-center gap-1.5 text-[15px] text-ink no-underline transition-colors duration-200 ease-out-soft hover:text-signal"
                >
                  {link.label}
                  {link.icon}
                </a>
              ))}
            </nav>
          ) : (
            <span />
          )}
          <p className="label">
            © {year} {site.name.accent} {site.name.rest}
          </p>
        </div>
        <p
          aria-hidden="true"
          className="wordmark overflow-hidden px-3 pt-8 pb-3 type-wordmark desk:px-5 desk:pt-12"
        >
          {Array.from(site.name.accent).map((letter, index) => (
            <span key={index}>{letter}</span>
          ))}
          <span className="text-signal">.</span>
        </p>
      </div>
    </footer>
  );
}
