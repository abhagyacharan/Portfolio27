import type { Site } from '@/content';

type FooterLink = { label: string; href: string };

/** Links shown in the footer and on the home page, in order. Email only when it is set. */
export function elsewhereLinks(site: Site): FooterLink[] {
  return [
    { label: 'GitHub', href: site.links.github },
    { label: 'LinkedIn', href: site.links.linkedin },
    { label: 'X', href: site.links.x },
    ...(site.email ? [{ label: 'Email', href: `mailto:${site.email}` }] : []),
    { label: 'Résumé', href: site.resume },
  ];
}

export function SiteFooter({ site }: { site: Site }) {
  const year = new Date().getFullYear();
  return (
    <footer className="w-full border-t border-line text-sm text-muted">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-x-8 gap-y-2 px-6 pt-7 pb-9">
        <nav aria-label="Elsewhere" className="flex flex-wrap gap-x-6">
          {elsewhereLinks(site).map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="inline-flex min-h-11 items-center text-muted no-underline transition-colors duration-200 ease-out-soft hover:text-ink"
            >
              {link.label}
            </a>
          ))}
        </nav>
        <p className="label-mono">© {year}</p>
      </div>
    </footer>
  );
}
