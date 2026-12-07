# Phase 4: Live data (GitHub, Strava, music)

Status: done (2026-12-08; built without stop points, as the owner asked on 2026-12-07)
Started: 2026-12-07
PRD: [../prd.md](../prd.md) §6, §8 · ADR: [0004](../adr/0004-sqlite-not-postgres-redis.md),
[0005](../adr/0005-refresh-on-request.md), [0007](../adr/0007-svg-route-maps.md),
[0008](../adr/0008-music-curated-then-lastfm.md)

## 1. Goal

The room and the pages show real data: the latest public commit on the desk's left monitor, in the
desk panel and in `git log`; Strava totals, the latest activity and trimmed route lines on `/moves`,
in the bike panel, on the wall map and in `stats`; and the record player's track (curated, or live
from Last.fm when it's set up). Every source works with no credentials at all: the code ships before
the owner adds secrets, and the site then shows its fallbacks.

## 2. In scope

### 2.1 Server foundation (ADR 0004, 0005; CLAUDE.md Security and privacy)
- `src/server/env.ts`: reads and validates the optional variables with Zod, once. Missing variables
  mean "source not set up", never a crash. Variables: `GITHUB_USER`, `GITHUB_TOKEN`,
  `STRAVA_CLIENT_ID`, `STRAVA_CLIENT_SECRET`, `STRAVA_REFRESH_TOKEN` (first token only; later ones
  live in SQLite), `LASTFM_API_KEY`, `LASTFM_USER`, `DATA_DIR` (default `./data`, `/app/data` in
  Docker). `.env.example` lists each with a comment.
- `src/server/db.ts`: `node:sqlite` (`DatabaseSync`), one file `DATA_DIR/portfolio.db`, created on
  first use with a tiny migration (`cache(key, value_json, fetched_at)`, `strava_token(…)`). Tests use
  a temp file.
- `src/server/swr.ts`: `cached(key, maxAgeMs, fetcher, fallback)`: returns the cached value; if stale,
  returns it and starts one background refresh (single-flight per key); with nothing cached, awaits
  the first fetch with a short timeout (3 s) and falls back on failure or timeout. Errors are logged
  as one line with the source name and status, never with tokens or response bodies. Tests: fresh,
  stale, missing, failing, concurrent.
- During `next build`, sources return their fallbacks without touching the network or the database.
- Pages showing live data render fresh enough without blocking: use Next 16's recommended approach
  (read `node_modules/next/dist/docs/` first: `revalidate`, `connection()`, or `use cache`), and keep
  subpages fast (PRD §8). Chosen: `export const revalidate = 60` on `/`, `/room`, `/moves` and
  `/music` (ADR 0013).
- Shared serialisable types in `src/lib/live/types.ts` (`Commit`, `MovesSummary`, `Activity`,
  `Track`, `RoomLive`) and pure helpers in `src/lib/live/` (time ago, distance and pace formatting,
  message trimming, polyline decode, route trimming, SVG projection) with tests.
- Room plumbing: one `RoomLive` object (latest commit, bike tag, map routes, record track) is built on
  the server and passed through `LiveRoom` into the canvas via a small context or store slice, so
  objects read it without prop drilling. Every field has a static fallback.

### 2.2 GitHub (PRD §6.1)
- `src/server/github.ts`: public events for `GITHUB_USER` (token only raises the rate limit), push
  events in public repos only, the last 5 commits (repo, first line of the message, time, URL). Cached
  10 minutes. Without `GITHUB_USER`: fallback (no commits).
- Desk left monitor (`src/room/objects/GamingDesk.tsx`): big type, repo name and "2h ago" on one line,
  the message cut to ~28 characters on the next, drawn on a canvas texture redrawn only when the data
  changes. Fallback: the current static screen.
- `src/components/live/LatestCommit.tsx`: the commit for the desk panel and home (repo, message, time
  ago, link). Hidden when there's none.
- Terminal `git log` prints the 5 commits or the fallback line.

### 2.3 Strava (PRD §6.3)
- `src/server/strava.ts`: refresh-token flow; the newest refresh token is stored in SQLite and
  replaces the old one; the env token is only the seed. Refreshed at most hourly per ADR 0005.
  Fetches the last activities (enough pages to cover the current year, with a cap) and keeps **only
  `visibility === 'everyone'`** (and not `private`). Totals per type (runs, rides, walks; this year
  and all time) are computed from those public activities, so private ones never count. The last 10
  public activities keep type, distance, moving time, date and the summary polyline, **trimmed ~500 m
  at both ends** before it is stored or sent anywhere. Raw polylines are never stored or sent to the
  browser, and neither are coordinates: the server projects trimmed routes into SVG path data
  (`Activity.path` in `ROUTE_BOX`, `RoomLive.mapPaths` in `WALL_MAP_BOX`, both in
  `src/lib/live/types.ts`; ADR 0013).
- `src/components/live/` pieces for `/moves` and the bike panel: totals cells, the latest activity
  ("5.2 km run · yesterday"), a small SVG route map (ADR 0007), the list of recent activities, and the
  "Powered by Strava" credit wherever the data appears. Without Strava: the current empty state.
- The room: the bike tag ("312 km this year") and the wall map's pins or route lines from the trimmed
  routes (`src/room/objects/MovesCorner.tsx`), with the current decoration as fallback.
- Terminal `stats` prints the totals or the fallback line.

### 2.4 Music (PRD §6.2, ADR 0008)
- Curated `content/music.json` stays the base. `src/server/lastfm.ts` (optional): recent tracks for
  `LASTFM_USER`, the now-playing flag or the last played time, cached 1 minute.
- The record player shows the current or last track (label text on the record or a small card), the
  music panel and `/music` show "Now playing" / "Last played · 3h ago" above the curated list.
- Terminal `play` prints the track or the first curated entry.

### 2.5 Tests
- Unit tests for every pure helper and for each source with `fetch` mocked: success, private items
  filtered, failure → fallback, rate-limit response → fallback, token rotation saved (Strava).
- e2e runs with no credentials and checks the fallbacks render and nothing errors.

## 3. Out of scope
- Real credentials: the owner adds them to `.env.local` and the server env file.
- Personal bests (PRD mentions "if I want them": parked), weather, visitor counter.

## 4. Decisions taken by default
- **D1** Totals are computed from public activities, not Strava's athlete stats endpoint, so walks are
  included and nothing private can count.
- **D2** "Powered by Strava" as text in the credit line; the owner checks Strava's current brand
  guidelines and API agreement before launch (phase 5 checklist).
- **D3** The first fetch with an empty cache waits at most 3 s, then the fallback shows.

### As built (differences and additions)
- Rendering: `revalidate = 60` on `/`, `/room`, `/moves`, `/music` (ADR 0013). Fetchers must not use
  `cache: 'no-store'` (it breaks regeneration); each request has an 8 s limit and a failing source
  rests up to 5 minutes before the next attempt.
- Routes reach the browser only as projected SVG paths (`Activity.path`, `RoomLive.mapPaths`).
- Strava: scope `activity:read` (not `read_all`), pages of 200, at most 10 pages (2 000 activities).
  Virtual and trainer activities count in the totals but have no route. The wall map keeps routes
  within 30 km of the newest one. If the stored refresh token is refused and the env token differs,
  it retries once with the env token (re-authorising without wiping the database).
- The record player shows a small track card beside the turntable: the Last.fm track, else the first
  curated entry. `/music` and the records panel show "Now playing / Last played" only for a live
  track.
- The home page shows the latest commit under the projects. The Strava credit is on `/moves`, in the
  bike panel and at the end of `stats`; not on the bike tag or wall map (room decoration).
- Not done: "this year" totals roll over only when Strava data is refetched after New Year (parked).

## 5. Done when
- With no env vars, every page, panel and command shows its fallback, and nothing errors.
- With mocked sources (tests), each source shows its data in the room, panels, pages and terminal.
- No secret or private activity can reach the browser; route ends are trimmed before storage.
- Checks and e2e pass; docs updated (ADR for the rendering choice if it's a real decision).

## Build plan

Order: wp1 → (wp2 ∥ wp3 ∥ wp4) → wp5.

### wp1: Live-data foundation
Model: opus
Depends on: none
Files: `src/server/{env,db,swr}.ts` (+ tests), `src/lib/live/**` (+ tests), `.env.example`,
`src/room/live.ts` (context or store slice), `src/room/LiveRoom.tsx`, `src/room/RoomCanvas.tsx`,
`src/room/Room.tsx` (only to pass `RoomLive` through), `src/app/page.tsx`, `src/app/room/page.tsx`
(pass a fallback `RoomLive`), `src/server/room-live.ts` (builds `RoomLive`; sources added by later
packages call into it)
Do: §2.1.
Done when: tests for env, db, swr and helpers pass; the room reads a fallback `RoomLive`; checks pass.

### wp2: GitHub
Model: sonnet
Depends on: wp1
Files: `src/server/github.ts` (+ test), `src/components/live/LatestCommit.tsx`,
`src/room/objects/GamingDesk.tsx` (left monitor only)
Do: §2.2 (the orchestrator wires panels, home and the terminal in wp5).

### wp3: Strava
Model: opus
Depends on: wp1
Files: `src/server/strava.ts` (+ test), `src/components/live/{MovesTotals,LatestActivity,RouteMap,ActivityList,StravaCredit}.tsx`,
`src/room/objects/MovesCorner.tsx` (bike tag and map only)
Do: §2.3.

### wp4: Music
Model: sonnet
Depends on: wp1
Files: `src/server/lastfm.ts` (+ test), `src/components/live/NowPlaying.tsx`,
`src/room/objects/RecordPlayer.tsx` (track label only)
Do: §2.4.

### wp5: Wiring, e2e, review, docs (orchestrator)
Depends on: wp2, wp3, wp4
Do: wire sources into `src/server/room-live.ts`, `src/room/panels/panels.tsx`, `/moves`, `/music`, home
and `terminalData()`; §2.5 e2e; reviewer; docs.
