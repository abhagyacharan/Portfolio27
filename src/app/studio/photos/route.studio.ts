import { onlyStudio } from '@/server/studio/guard';
import { PhotoError, takePhoto } from '@/server/studio/photos';

/** One photo from the form. It is made ready for the site and waits until its entry is saved. */
export async function POST(request: Request) {
  await onlyStudio();
  try {
    const photo = (await request.formData()).get('photo');
    if (!(photo instanceof File)) throw new PhotoError('No photo came through. Try again.');
    return Response.json({ file: await takePhoto(Buffer.from(await photo.arrayBuffer())) });
  } catch (error) {
    if (!(error instanceof PhotoError)) console.error('[studio] photo', error);
    const message =
      error instanceof PhotoError ? error.message : 'It could not be added. Is it over 60 MB?';
    return Response.json({ message }, { status: 400 });
  }
}
