import 'server-only';
import { parseContributions } from '@/lib/live/contributions';
import type { Contributions } from '@/lib/live/types';
import { githubConfig } from './env';
import { cached, HttpStatusError, FETCH_TIMEOUT_MS } from './swr';

/** A calendar changes slowly. */
const CALENDAR_MAX_AGE_MS = 60 * 60 * 1000;

/**
 * The last year of contributions, from the calendar GitHub shows to everyone on the public profile
 * (ADR 0025), so it can never hold more than a visitor could see there. Null when
 * GitHub is not configured, the request fails or the page has changed: the calendar is then left out.
 */
export async function contributions(): Promise<Contributions | null> {
  const config = githubConfig();
  if (!config) return null;
  return cached<Contributions | null>({
    key: 'github:contributions',
    maxAgeMs: CALENDAR_MAX_AGE_MS,
    fetcher: async () => {
      const response = await fetch(
        `https://github.com/users/${encodeURIComponent(config.user)}/contributions`,
        {
          signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
          headers: { Accept: 'text/html', 'User-Agent': 'portfolio27' },
        },
      );
      if (!response.ok) throw new HttpStatusError(response.status);
      const calendar = parseContributions(await response.text());
      if (!calendar) throw new TypeError('unexpected contributions page');
      return calendar;
    },
    fallback: null,
  });
}
