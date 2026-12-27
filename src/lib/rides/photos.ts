type Sized = { src: string; width: number; height: number };

/**
 * The photos that stand for a trip in one row at one height: its cover first, then the others in
 * order, until together they are `wide` times as wide as they are tall.
 */
export function pickPhotos<T extends Sized>(photos: T[], cover: string, wide: number): T[] {
  const ordered = [
    ...photos.filter(({ src }) => src === cover),
    ...photos.filter(({ src }) => src !== cover),
  ];
  const picked: T[] = [];
  let ratio = 0;
  for (const photo of ordered) {
    if (ratio >= wide) break;
    picked.push(photo);
    ratio += photo.width / photo.height;
  }
  return picked;
}
