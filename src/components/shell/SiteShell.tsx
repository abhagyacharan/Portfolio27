import type { ReactNode } from 'react';
import type { Pages, Site } from '@/content';
import { SiteFooter } from './SiteFooter';
import { SiteHeader, type NavLink } from './SiteHeader';

type SiteShellProps = {
  site: Site;
  pages: Pages;
  /** The resume link, or null while there is no file yet. */
  resumeHref: string | null;
  /** Turn off the active nav link (404). */
  showActive?: boolean;
  children: ReactNode;
};

/** The two pages, labelled from pages.json. */
export function navLinks(pages: Pages): NavLink[] {
  return [
    { href: '/', label: pages.work.name, tone: '[--tone:var(--blue)]', also: ['/projects'] },
    { href: '/life', label: pages.life.name, tone: '[--tone:var(--orange-text)]' },
  ];
}

/** The header, the page and the footer: shared by every page. */
export function SiteShell({ site, pages, resumeHref, showActive, children }: SiteShellProps) {
  return (
    <>
      <SiteHeader
        name={site.name}
        short={site.short}
        links={navLinks(pages)}
        themeLabels={pages.ui.theme}
        homeSuffix={pages.ui.menu.homeSuffix}
        navLabel={pages.ui.nav.main}
        showActive={showActive}
      />
      <main id="main">{children}</main>
      <SiteFooter site={site} ui={pages.ui} resumeHref={resumeHref} />
    </>
  );
}
