import { mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import sharp from 'sharp';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

import { PhotoError, takePhoto, waitingPhoto } from './photos';

let waiting: string;
beforeEach(() => {
  waiting = mkdtempSync(path.join(tmpdir(), 'studio-photos-'));
});
afterEach(() => rmSync(waiting, { recursive: true, force: true }));

/** A photo as a phone writes it: lying on its side, with the place it was taken inside. */
const fromPhone = () =>
  sharp({ create: { width: 3000, height: 1500, channels: 3, background: '#336699' } })
    .jpeg()
    .withExif({
      IFD0: { Make: 'Phone' },
      IFD3: { GPSLatitude: '17/1 23/1 0/1', GPSLatitudeRef: 'N' },
    })
    .withMetadata({ orientation: 6 })
    .toBuffer();

it('stands a photo up, makes it smaller and forgets where it was taken', async () => {
  const original = await fromPhone();
  expect((await sharp(original).metadata()).exif).toBeDefined();
  const file = await takePhoto(original, waiting);
  const { width, height, exif, orientation, format } = await sharp(
    waitingPhoto(file, waiting)!,
  ).metadata();
  expect({ width, height, format }).toEqual({ width: 1000, height: 2000, format: 'jpeg' });
  expect(exif).toBeUndefined();
  expect(orientation).toBeUndefined();
});

it('knows the same photo again', async () => {
  const original = await fromPhone();
  expect(await takePhoto(original, waiting)).toBe(await takePhoto(original, waiting));
  expect(readdirSync(waiting)).toHaveLength(1);
});

it('says what is wrong with a file it cannot take', async () => {
  await expect(takePhoto(Buffer.from('not a photo'), waiting)).rejects.toThrow(PhotoError);
  const heic = Buffer.concat([Buffer.from([0, 0, 0, 24]), Buffer.from('ftypheic0000')]);
  await expect(takePhoto(heic, waiting)).rejects.toThrow(/HEIC/);
});

it('gives out nothing but its own photos', () => {
  expect(waitingPhoto('../../package.json', waiting)).toBeNull();
  expect(waitingPhoto('photo-none.jpg', waiting)).toBeNull();
});
