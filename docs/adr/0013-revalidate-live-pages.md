# 0013. Live pages are static with a 60-second revalidate; routes go to the browser projected

- Status: accepted
- Date: 2026-12-08

## Context
Phase 4 puts live data (GitHub, Strava, Last.fm) on `/`, `/room`, `/moves` and `/music`. These pages
were fully static. The SQLite cache (ADR 0004, 0005) already keeps outside APIs off the request path,
but something has to decide when Next renders a page again. Separately, Strava route lines are
location data: even trimmed, raw latitude and longitude say more than a drawing needs.

## Decision
- Pages that show live data export `revalidate = 60` (Next's time-based regeneration). They stay
  static and fast; at most once a minute a request triggers a background render, which reads the
  SQLite cache through `cached()` (fresh, stale-and-refreshing, or the fallback). During
  `next build` every source returns its fallback, so the build never touches the network.
- Route lines are trimmed ~500 m at both ends and then projected on the server into a 0–1 box.
  Only those projected points reach HTML or client props; latitude and longitude never leave the
  server.

## Alternatives considered
- **Dynamic rendering on every request** (`connection()` or `revalidate = 0`): always current, but
  every visit pays for a server render, for data that changes every few minutes at most.
- **Cache Components (`use cache` with `cacheLife`)**: the newer model, but it changes how every page
  in the app is cached. Too much churn for four pages; revisit if the app moves to it.
- **Sending trimmed coordinates and projecting in the browser**: simpler client code, but it puts
  real location data in the page source for no visual gain.

## Consequences
- Live data on a page can be up to ~60 s older than the cache, which is itself refreshed per
  source (GitHub 10 min, music 1 min, Strava 1 h).
- Dev always renders on demand, so `pnpm dev` shows changes at once; check regeneration with
  `pnpm build && pnpm start`.
- Fetchers use `cache: 'no-store'`: the SQLite cache is the only cache layer for outside APIs.
