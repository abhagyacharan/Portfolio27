import { getCover } from '@/server/covers';
import { coverReleasesOnSite } from '@/server/listenbrainz';

// An album cover, served from this site (ADR 0020): fetched once from the Cover Art Archive and
// kept on disk, so visitors never call a third party. Only MusicBrainz ids are accepted, and only
// releases the site is showing are downloaded.
export const dynamic = 'force-dynamic';

/** The record stand-in (RecordFallback in CoverArt.tsx), in fixed colours: --night, --signal-hue
 *  and --on-field. The tile behind it is transparent, so the page's own tile colour shows. */
const RECORD_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="38" fill="#0f0f0e"/><g fill="none" stroke="#f7f5ef" stroke-opacity="0.16" stroke-width="0.6"><circle cx="50" cy="50" r="33"/><circle cx="50" cy="50" r="28"/><circle cx="50" cy="50" r="23"/></g><circle cx="50" cy="50" r="12" fill="#ff4a1c"/><circle cx="50" cy="50" r="1.8" fill="#0f0f0e"/></svg>`;

export async function GET(_request: Request, ctx: { params: Promise<{ release: string }> }) {
  const { release } = await ctx.params;
  const cover = await getCover(release, Date.now(), async (id) =>
    (await coverReleasesOnSite()).has(id),
  );
  if (!cover) {
    // No cover (none upstream, a bad id, or the archive is down): a record on a clear tile, the
    // same stand-in CoverArt draws. A 200 so browsers don't log a failed image; never cached, so
    // a cover that is still downloading (right after a deploy, say) shows on the next load.
    return new Response(RECORD_SVG, {
      headers: {
        'Content-Type': 'image/svg+xml',
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  }
  return new Response(new Uint8Array(cover.bytes), {
    headers: {
      'Content-Type': cover.type,
      // A release's cover does not change.
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
