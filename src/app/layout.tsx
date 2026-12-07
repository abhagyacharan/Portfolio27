import type { Metadata, Viewport } from 'next';
import { Bricolage_Grotesque, JetBrains_Mono } from 'next/font/google';
import { getPages, getSite } from '@/content';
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

// Name, role and location come from content/site.json. metadataBase is read at build time;
// it matters once there is an OG image (phase 5), when SITE_URL must be passed to the build.
export function generateMetadata(): Metadata {
  const site = getSite();
  const name = `${site.name.accent} ${site.name.rest}`;
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: `${name} · ${getPages().ui.titleRole}`, template: `%s · ${name}` },
    description: `${site.role} ${site.location}.`,
  };
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#fbfbf9',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${bricolage.variable} ${jetbrainsMono.variable}`}>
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
