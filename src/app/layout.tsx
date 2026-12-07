import type { Metadata, Viewport } from 'next';
import { Geist, Geist_Mono, Instrument_Serif } from 'next/font/google';
import { getPages, getSite } from '@/content';
import { siteUrl } from '@/server/site-url';
import './globals.css';

const geistSans = Geist({ variable: '--font-geist-sans', subsets: ['latin'] });
const geistMono = Geist_Mono({ variable: '--font-geist-mono', subsets: ['latin'] });
const instrumentSerif = Instrument_Serif({
  variable: '--font-instrument-serif',
  subsets: ['latin'],
  weight: '400',
  style: ['normal', 'italic'],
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
  colorScheme: 'dark',
  themeColor: '#06080c',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${instrumentSerif.variable}`}
    >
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
