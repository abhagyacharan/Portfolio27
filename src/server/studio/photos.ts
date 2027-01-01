import 'server-only';
import { createHash } from 'node:crypto';
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { PHOTO_FILE } from '@/lib/studio/draft';
import { places } from './entries';

/** The long side of a photo on the site. */
const LONGEST = 2000;
const FORGET_AFTER = 14 * 24 * 60 * 60 * 1000;

/** A photo the Studio cannot take, with words for the person who added it. */
export class PhotoError extends Error {}

/**
 * Turns a photo from a phone or camera into one for the site: upright, 2000 px at most, a JPEG, and
 * without anything written inside it (where it was taken, with what). It waits in data/ until its entry
 * is saved. It is named after what is in it, so the same photo is never there twice and a new one
 * never gets the name of an old one that browsers still remember.
 */
export async function takePhoto(bytes: Buffer, waiting = places().waiting): Promise<string> {
  let photo: Buffer;
  try {
    photo = await sharp(bytes)
      .rotate()
      .resize({ width: LONGEST, height: LONGEST, fit: 'inside', withoutEnlargement: true })
      .flatten({ background: '#ffffff' })
      .jpeg({ quality: 82, mozjpeg: true })
      .toBuffer();
  } catch {
    const heic = /^ftyp(?:hei|hev|mif|msf)/.test(bytes.subarray(4, 12).toString('latin1'));
    throw new PhotoError(
      heic
        ? 'This is an iPhone photo (HEIC). Export it as a JPEG first.'
        : 'This file could not be read as a photo. Use a JPEG, PNG or WebP.',
    );
  }
  const file = `photo-${createHash('sha256').update(photo).digest('hex').slice(0, 10)}.jpg`;
  mkdirSync(waiting, { recursive: true });
  forgetOld(waiting);
  writeFileSync(path.join(waiting, file), photo);
  return file;
}

/** Photos that were added to something that was never saved. */
function forgetOld(waiting: string): void {
  for (const file of readdirSync(waiting)) {
    const full = path.join(waiting, file);
    if (PHOTO_FILE.test(file) && Date.now() - statSync(full).mtimeMs > FORGET_AFTER) rmSync(full);
  }
}

export function waitingPhoto(file: string, waiting = places().waiting): Buffer | null {
  if (!PHOTO_FILE.test(file)) return null;
  const full = path.join(waiting, file);
  return existsSync(full) ? readFileSync(full) : null;
}
