/**
 * Where a track's Listen link goes. The scrobbler often sends only the page the song played on,
 * which for YouTube Music is the site's root, not the song. A link that names a song (a `watch?v=`
 * page, a playlist, or any other site's path) is kept; a bare YouTube Music page becomes a search
 * for the title and artist, whose top result is the song. Anything else that is not https: none.
 */
export function listenLink(
  origin: string | undefined,
  title: string,
  artist: string,
): string | undefined {
  if (!origin) return undefined;
  let url: URL;
  try {
    url = new URL(origin);
  } catch {
    return undefined;
  }
  if (url.protocol !== 'https:') return undefined;
  const youtubeMusic = url.hostname === 'music.youtube.com';
  if (youtubeMusic && !url.searchParams.has('v') && !url.searchParams.has('list')) {
    const search = new URL('https://music.youtube.com/search');
    search.searchParams.set('q', `${title} ${artist}`);
    return search.toString();
  }
  return origin;
}
