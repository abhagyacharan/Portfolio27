import 'server-only';
import { headers } from 'next/headers';

const LOCAL = /^(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/;

/** Whether a request may use the Studio: it was started as one, and is asked by a page on this computer. */
export function isStudioRequest(
  { host, origin }: { host: string | null; origin: string | null },
  env: Record<string, string | undefined> = process.env,
): boolean {
  if (env.STUDIO !== '1' || env.NODE_ENV === 'production') return false;
  if (!host || !LOCAL.test(host)) return false;
  return origin === null || origin === `http://${host}`;
}

/** Stops anything that is not the Studio's own page from writing files or publishing. */
export async function onlyStudio(): Promise<void> {
  const list = await headers();
  if (!isStudioRequest({ host: list.get('host'), origin: list.get('origin') })) {
    throw new Error('Only the Studio on this computer can do this.');
  }
}
