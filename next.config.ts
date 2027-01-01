import type { NextConfig } from 'next';

/*
 * Security headers (phase 5 spec §2.2). Everything is served from this origin: fonts are
 * self-hosted by next/font, live data is rendered on the server, and there are no third-party
 * scripts. 'unsafe-inline' for scripts is what Next's inline bootstrap needs without nonces (a
 * nonce would make every page dynamic); styles need it for React's style attributes. Production only: the dev server needs eval for refresh.
 */
const contentSecurityPolicy = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ');

const securityHeaders = [
  { key: 'Content-Security-Policy', value: contentSecurityPolicy },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
];

/*
 * `pnpm studio` (ADR 0026): the only time `*.studio.tsx` files are routes, so the Studio is never part of
 * the site. It builds into a folder of its own, so it can run beside `pnpm dev`.
 */
const isStudio = process.env.STUDIO === '1' && process.env.NODE_ENV === 'development';
const studioConfig: NextConfig = {
  distDir: '.next-studio',
  // Its own too, or the types of its routes would get in the way of the site's.
  typescript: { tsconfigPath: 'tsconfig.studio.json' },
  pageExtensions: ['studio.tsx', 'studio.ts', 'tsx', 'ts'],
  devIndicators: false,
  // Photos straight from a camera; src/proxy.ts makes Next keep a copy of every upload.
  experimental: { proxyClientMaxBodySize: '60mb' },
};

const nextConfig: NextConfig = {
  output: 'standalone',
  ...(isStudio ? studioConfig : {}),
  async redirects() {
    return [
      { source: '/about', destination: '/', permanent: true },
      { source: '/projects', destination: '/#projects', permanent: true },
      { source: '/moves', destination: '/life', permanent: true },
      { source: '/moves/:slug', destination: '/life/:slug', permanent: true },
      { source: '/music', destination: '/life#music', permanent: true },
      // The 3D room is gone (ADR 0024).
      { source: '/room', destination: '/', permanent: false },
      { source: '/now', destination: '/#work-currently', permanent: true },
    ];
  },
  async headers() {
    if (process.env.NODE_ENV !== 'production') return [];
    return [{ source: '/:path*', headers: securityHeaders }];
  },
};

export default nextConfig;
