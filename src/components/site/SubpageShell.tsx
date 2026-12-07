import type { ReactNode } from 'react';
import { Frame } from '@/components/ui';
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

/**
 * The dashed frame with the top bar, the main landmark and the footer, shared by every subpage.
 * `main` is a column of the frame: put Sections (or a PageContainer) straight inside it.
 */
export function SubpageShell({ site, pages, resumeHref, showActive, children }: SubpageShellProps) {
  return (
    <Frame>
      <SiteHeader
        name={site.name}
        links={navLinks(pages)}
        room={{ href: '/room', label: pages.home.roomLink }}
        menuLabels={pages.ui.menu}
        navLabel={pages.ui.nav.main}
        showActive={showActive}
      />
      <main id="main" className="flex flex-1 flex-col">
        {children}
      </main>
      <SiteFooter
        site={site}
        labels={pages.ui.links}
        navLabel={pages.ui.nav.elsewhere}
        resumeHref={resumeHref}
      />
    </Frame>
  );
}
