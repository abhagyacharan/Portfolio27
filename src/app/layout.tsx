import type { Metadata, Viewport } from 'next';
import { Big_Shoulders, Host_Grotesk } from 'next/font/google';
import { getPages, getSite } from '@/content';
import { noindex } from '@/server/noindex';
import { stripMarks } from '@/lib/marks';
import { THEME_COLOR, themeScript } from '@/lib/theme';
import { siteUrl } from '@/server/site-url';
import './globals.css';

// Self-hosted at build time by next/font (no request to Google at runtime). Host Grotesk is the site;
// Big Shoulders is only for the pieces of Trackr, which is set in it.
const host = Host_Grotesk({ variable: '--font-host', subsets: ['latin'] });
const shoulders = Big_Shoulders({
  variable: '--font-shoulders',
  subsets: ['latin'],
  preload: false,
});

// Name, role and location come from content/site.json. metadataBase is read when a page is
// rendered, mostly at build time: SITE_URL must reach the build for absolute share-image URLs
// (docs/launch-checklist.md). The share image itself is src/app/opengraph-image.tsx.
export function generateMetadata(): Metadata {
  const site = getSite();
  const name = `${site.name.accent} ${site.name.rest}`;
  // Who I am and, from the end of the intro, what I'm looking for.
  const description = `${site.role}. ${stripMarks(site.about.split('\n\n').at(-1)!)}`;
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: `${name} · ${getPages().ui.titleRole}`, template: `%s · ${name}` },
    description,
    // No description here: each page's own description fills og:description.
    openGraph: { type: 'website', siteName: name, locale: 'en_IN' },
    twitter: { card: 'summary_large_image' },
    // Staging: NOINDEX=1 also sends X-Robots-Tag from src/proxy.ts at runtime.
    ...(noindex() ? { robots: { index: false, follow: false } } : {}),
  };
}

export const viewport: Viewport = {
  colorScheme: 'dark light',
  themeColor: THEME_COLOR.dark,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`dark ${host.variable} ${shoulders.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* Takes html.dark off again before first paint for those who chose light (src/lib/theme.ts); the CSP allows inline scripts. */}
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <a
          href="#main"
          className="sr-only rounded-xl bg-ink px-4 py-3 font-semibold text-on-ink focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-3"
        >
          {getPages().ui.skipLink}
        </a>
        {children}
      </body>
    </html>
  );
}
