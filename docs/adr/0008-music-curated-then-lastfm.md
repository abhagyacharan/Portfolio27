# 0008. Music: curated list first, Last.fm optional

- Status: accepted; the live source is superseded by 0019 (ListenBrainz)
- Date: 2026-12-07

## Context
I listen on YouTube Music, which has no official API for what I'm playing.

## Decision
v1 uses `content/music.json`, a hand-picked "on repeat" list. Live "now playing" is optional, added
later: scrobble YouTube Music to Last.fm with the Web Scrobbler browser extension, and read Last.fm's
recent-tracks API (cached 1 min).

## Alternatives considered
- **Unofficial YouTube Music APIs**: need my account cookies; fragile and against their terms.
- **Spotify**: not what I use.

## Consequences
- Live music only covers scrobbled listening (like desktop with the extension), so the curated list
  always stays on the panel.
