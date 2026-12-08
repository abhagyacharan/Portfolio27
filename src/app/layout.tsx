import type { Metadata, Viewport } from 'next';
import { Bricolage_Grotesque, JetBrains_Mono } from 'next/font/google';
import { getPages, getSite } from '@/content';
import { noindex } from '@/server/noindex';
import { themeScript } from '@/lib/theme';
import { siteUrl } from '@/server/site-url';
import './globals.css';

// Self-hosted at build time by next/font (no request to Google at runtime). Bricolage is the
// variable font with its optical-size and width axes (weights 200-800); globals.css sets the axes.
const bricolage = Bricolage_Grotesque({
  variable: '--font-bricolage',
  subsets: ['latin'],
  axes: ['opsz', 'wdth'],
});
const jetbrainsMono = JetBrains_Mono({
  variable: '--font-jetbrains-mono',
  subsets: ['latin'],
  weight: ['400', '500', '700'],
});

// Name, role and location come from content/site.json. metadataBase is read when a page is
// rendered, mostly at build time: SITE_URL must reach the build for absolute share-image URLs
// (docs/launch-checklist.md). The share image itself is src/app/opengraph-image.tsx.
export function generateMetadata(): Metadata {
  const site = getSite();
  const name = `${site.name.accent} ${site.name.rest}`;
  const description = `${site.role} ${site.location}.`;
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
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f7f5ef' },
    { media: '(prefers-color-scheme: dark)', color: '#0f0f0e' },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${bricolage.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* Sets html.dark before first paint (src/lib/theme.ts); the CSP allows inline scripts. */}
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <a
          href="#main"
          className="sr-only rounded-pill bg-ink px-4 py-2 text-sm font-medium text-bg focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50"
        >
          {getPages().ui.skipLink}
        </a>
        {children}
      </body>
    </html>
  );
}
