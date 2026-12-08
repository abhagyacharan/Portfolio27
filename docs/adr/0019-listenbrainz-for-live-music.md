# 0019. ListenBrainz, not Last.fm, for live music

- Status: accepted
- Date: 2026-12-09

## Context

ADR 0008 planned the optional live track through Last.fm: scrobble YouTube Music to it, then read
its recent-tracks API with an API key. Last.fm now needs a paid Pro subscription to create and use
API keys, so the site could not read the owner's plays without paying.

## Decision

Read the live track from ListenBrainz: `GET /1/user/<user>/playing-now`, and when nothing is
playing, `GET /1/user/<user>/listens?count=1`. Both are public and need no key; the only setting
is `LISTENBRAINZ_USER`. Cached a minute (swr), null on any failure, so the curated entry shows.
The link on the track is Web Scrobbler's `origin_url` (the YouTube Music page) when it is https.

## Alternatives considered

- **Pay for Last.fm Pro**: a subscription for one line on a portfolio.
- **Read the public Last.fm profile page**: breaks on any page change, against their terms.
- **Curated only**: stays the fallback either way.

## Consequences

- No secret for music any more: the username is not sensitive, and nothing to leak in logs.
- The owner scrobbles to ListenBrainz with Web Scrobbler (desktop) or Pano Scrobbler (Android),
  each with the ListenBrainz user token (that token stays in the scrobbler, never on the server).
  Setup: `docs/music-setup.md`.
- ADR 0008's curated-first rule stands; only its live source changed.
