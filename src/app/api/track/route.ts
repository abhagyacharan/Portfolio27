import { recentTrack } from '@/server/listenbrainz';

// The live track for the now-playing line, polled by the browser (LiveTrack). Per request; the
// ListenBrainz answer itself is cached for 10 s on the server, so polling never hammers it.
export const dynamic = 'force-dynamic';

export async function GET() {
  const track = await recentTrack();
  return Response.json({ track }, { headers: { 'Cache-Control': 'no-store' } });
}
