import type { Pages, Site } from '@/content';
import { isLiveHref } from '@/lib/links';

type FooterLink = { label: string; href: string };
type LinkLabels = Pages['ui']['links'];

/** Links shown in the footer, in order. Placeholders ("#") and a missing résumé are left out. */
export function elsewhereLinks(
  site: Site,
  labels: LinkLabels,
  resumeHref: string | null,
): FooterLink[] {
  const links: { label: string; href: string | null | undefined }[] = [
    { label: labels.github, href: site.links.github },
    { label: labels.linkedin, href: site.links.linkedin },
    { label: labels.x, href: site.links.x },
    { label: labels.email, href: site.email ? `mailto:${site.email}` : null },
    { label: labels.resume, href: resumeHref },
  ];
  return links.filter((link): link is FooterLink => isLiveHref(link.href));
}

type SiteFooterProps = { site: Site; labels: LinkLabels; resumeHref: string | null };

export function SiteFooter({ site, labels, resumeHref }: SiteFooterProps) {
  const links = elsewhereLinks(site, labels, resumeHref);
  const year = new Date().getFullYear();
  return (
    <footer className="w-full border-t border-line text-sm text-muted">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-x-8 gap-y-2 px-6 pt-7 pb-9">
        {links.length > 0 ? (
          <nav aria-label="Elsewhere" className="flex flex-wrap gap-x-6">
            {links.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="inline-flex min-h-11 items-center text-muted no-underline transition-colors duration-200 ease-out-soft hover:text-ink"
              >
                {link.label}
              </a>
            ))}
          </nav>
        ) : (
          <span />
        )}
        <p className="label-mono">© {year}</p>
      </div>
    </footer>
  );
}
