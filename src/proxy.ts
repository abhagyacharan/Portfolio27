import { NextResponse } from 'next/server';
import { noindex } from '@/server/noindex';

/**
 * Runs per request, so it reads NOINDEX from the running container: staging needs no rebuild.
 * With NOINDEX=1 every response says `X-Robots-Tag: noindex, nofollow`; otherwise it does nothing.
 */
export function proxy() {
  const response = NextResponse.next();
  if (noindex()) response.headers.set('X-Robots-Tag', 'noindex, nofollow');
  return response;
}

export const config = {
  // Pages and routes only: not build assets, images or files from public/.
  matcher: ['/((?!_next/static|_next/image|.*\\.(?:png|jpg|svg|ico|pdf|woff2?)$).*)'],
};
