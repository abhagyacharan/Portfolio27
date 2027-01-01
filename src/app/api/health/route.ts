// Health check for Docker and the tunnel, and which commit is running (set when the image is built; the
// Studio looks at it to see that something is live). Rendered per request, never cached.
export const dynamic = 'force-dynamic';

export function GET() {
  return Response.json(
    { status: 'ok', version: process.env.GIT_SHA || undefined },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}
