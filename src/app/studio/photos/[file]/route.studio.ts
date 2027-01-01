import { onlyStudio } from '@/server/studio/guard';
import { waitingPhoto } from '@/server/studio/photos';

/** A photo that waits to be saved. */
export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  await onlyStudio();
  const photo = waitingPhoto((await params).file);
  if (!photo) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(photo), { headers: { 'Content-Type': 'image/jpeg' } });
}
