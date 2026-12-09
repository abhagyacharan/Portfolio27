/**
 * Album covers (ADR 0020): MusicBrainz release ids from ListenBrainz, images from the Cover Art
 * Archive, served through our own `/api/cover/<release>` so visitors never call a third party.
 */

const MBID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/** A MusicBrainz id (a lower-case UUID). The cover route accepts nothing else. */
export function isMbid(value: unknown): value is string {
  return typeof value === 'string' && MBID.test(value);
}

/** Our path for a release's front cover, or undefined for anything that is not an MBID. */
export function coverPath(release: unknown): string | undefined {
  return isMbid(release) ? `/api/cover/${release}` : undefined;
}

/** True for a cover served by our cover route (next/image should not re-optimise it). */
export function isCoverRoute(src: string): boolean {
  return src.startsWith('/api/cover/');
}

/** One play as the album ranking needs it. */
export type PlayedRelease = {
  release: string;
  artist: string;
  /** The release id that has cover art, when ListenBrainz knows one. */
  coverRelease?: string;
};

export type RankedAlbum = { title: string; artist: string; cover: string };

/**
 * The albums played most in a run of plays, most played first (ties: the most recent first),
 * only those with a cover, at most `limit`. Plays are newest first.
 */
export function rankAlbums(plays: readonly PlayedRelease[], limit: number): RankedAlbum[] {
  const byCover = new Map<string, { album: RankedAlbum; count: number; first: number }>();
  plays.forEach((play, index) => {
    const cover = coverPath(play.coverRelease);
    if (!cover || !play.release.trim()) return;
    const seen = byCover.get(cover);
    if (seen) seen.count += 1;
    else
      byCover.set(cover, {
        album: { title: play.release, artist: play.artist, cover },
        count: 1,
        first: index,
      });
  });
  return [...byCover.values()]
    .sort((a, b) => b.count - a.count || a.first - b.first)
    .slice(0, limit)
    .map((entry) => entry.album);
}

/** Compares names loosely: case, spacing and punctuation do not matter. */
export function sameName(a: string | undefined, b: string | undefined): boolean {
  if (!a || !b) return false;
  const norm = (s: string) =>
    s
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[^\p{L}\p{N}]+/gu, '');
  const x = norm(a);
  return x.length > 0 && x === norm(b);
}
