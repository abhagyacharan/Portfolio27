import type { ReactNode } from 'react';
import type { Pages, Site } from '@/content';
import { SiteFooter } from './SiteFooter';
import { SiteHeader, type NavLink } from './SiteHeader';

/** The subpage nav links, labelled from pages.json. */
export function navLinks(pages: Pages): NavLink[] {
  return [
    { href: '/projects', label: pages.projects.name },
    { href: '/moves', label: pages.moves.name },
    { href: '/music', label: pages.music.name },
    { href: '/now', label: pages.now.name },
    { href: '/about', label: pages.about.name },
  ];
}

type SubpageShellProps = {
  site: Site;
  pages: Pages;
  /** The résumé link, or null while there is no file yet. */
  resumeHref: string | null;
  /** Turn off the active nav link (404). */
  showActive?: boolean;
  children: ReactNode;
};

/** Top bar, main landmark and footer shared by every subpage. */
export function SubpageShell({ site, pages, resumeHref, showActive, children }: SubpageShellProps) {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader
        name={site.name}
        links={navLinks(pages)}
        room={{ href: '/room', label: pages.home.roomLink }}
        menuLabels={pages.ui.menu}
        showActive={showActive}
      />
      <main id="main" className="flex flex-1 flex-col">
        {children}
      </main>
      <SiteFooter site={site} labels={pages.ui.links} resumeHref={resumeHref} />
    </div>
  );
}
