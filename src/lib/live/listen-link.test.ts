import { describe, expect, it } from 'vitest';
import { listenLink } from './listen-link';

describe('listenLink', () => {
  it('turns a bare YouTube Music page into a search for the song', () => {
    expect(listenLink('https://music.youtube.com/', 'Paro', 'Aditya Rikhari')).toBe(
      'https://music.youtube.com/search?q=Paro+Aditya+Rikhari',
    );
    expect(listenLink('https://music.youtube.com/library', 'A & B', 'C')).toBe(
      'https://music.youtube.com/search?q=A+%26+B+C',
    );
  });

  it('keeps a link that already names the song', () => {
    const watch = 'https://music.youtube.com/watch?v=abc123&list=RD';
    expect(listenLink(watch, 'Paro', 'Aditya Rikhari')).toBe(watch);
    const other = 'https://open.spotify.com/track/xyz';
    expect(listenLink(other, 'Paro', 'Aditya Rikhari')).toBe(other);
  });

  it('gives nothing for a missing, broken or non-https link', () => {
    expect(listenLink(undefined, 'a', 'b')).toBeUndefined();
    expect(listenLink('not a url', 'a', 'b')).toBeUndefined();
    expect(listenLink('http://music.youtube.com/', 'a', 'b')).toBeUndefined();
  });
});
