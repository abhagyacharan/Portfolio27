# 0020. Album covers from the Cover Art Archive, served by the site

- Status: accepted
- Date: 2026-12-09

## Context

The music page showed hand-written albums (placeholder art until covers were added by hand) and a
now-playing line with no picture. YouTube Music has no API. ListenBrainz (ADR 0019) already
matches past listens to MusicBrainz releases, and each match says which release has cover art.
The owner OK'd adding the Cover Art Archive as a new outside service.

## Decision

- **Albums:** ListenBrainz's monthly `stats/release-groups` when it has at least three albums with
  covers, else the most played albums with covers in the last 100 listens. Shown once there are
  at least three; until then (or on any failure) the hand-written `content/music.json` list.
  Cached an hour.
- **Now playing:** a playing song is not matched yet, so its cover comes from an earlier listen of
  the same song, else of the same album by the same artist, else (only with the optional
  `LISTENBRAINZ_TOKEN`) ListenBrainz's `metadata/lookup`. Last-played tracks carry their own match.
- **Images:** `/api/cover/<release>` fetches `coverartarchive.org/release/<id>/front-500` once,
  saves it in `DATA_DIR/covers`, and serves it with a year's immutable cache. Only MusicBrainz ids
  (lower-case UUIDs) are accepted. "No cover" is remembered for 6 hours, a failed download for 5
  minutes. Covers are fetched in the background as soon as the album list is known, because the
  archive can take ~10 s to hand an image over.

## Alternatives considered

- **Hot-link the archive's images:** every visitor's browser would call archive.org, against the
  PRD's no-third-parties rule. Proxying keeps visitors talking only to this site.
- **next/image remote patterns:** same result with more config, and the optimiser would re-encode
  images that are already sized; the cover route is served `unoptimized`.
- **MusicBrainz search API directly:** a second new service with a 1 request/s limit, for what
  ListenBrainz already does.
- **YouTube thumbnails:** the scrobblers send a generic `music.youtube.com` link, no video id.

## Consequences

- Matching depends on MusicBrainz, which volunteers fill in: many international releases and a
  good share of Telugu and Tamil film albums match; songs that don't simply show no cover.
- The site keeps cover files on disk (~80 KB each); they can be deleted at any time and come back.
- `LISTENBRAINZ_TOKEN` is the only new secret, optional, server-only, never logged or part of a
  cache key. Without it everything works except instant covers for songs never played before.
- Update (2026-12-13, security review): the route downloads only releases the site is showing
  (the live track and the albums on repeat), so a visitor cannot make the server fetch and keep
  arbitrary covers. Saved covers older than 15 days are deleted (checked at most once a day); a
  cover still on the site is downloaded again. Anything else gets a record image instead.
