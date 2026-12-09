import { getCover } from '@/server/covers';

// An album cover, served from this site (ADR 0020): fetched once from the Cover Art Archive and
// kept on disk, so visitors never call a third party. Only MusicBrainz ids are accepted.
export const dynamic = 'force-dynamic';

export async function GET(_request: Request, ctx: { params: Promise<{ release: string }> }) {
  const { release } = await ctx.params;
  const cover = await getCover(release);
  if (!cover) {
    return new Response(null, {
      status: 404,
      headers: { 'Cache-Control': 'public, max-age=3600' },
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
