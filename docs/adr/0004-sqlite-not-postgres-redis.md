# 0004. SQLite for live-data cache and the Strava token; no Postgres or Redis

- Status: accepted
- Date: 2026-12-07

## Context
Content lives in files (ADR 0003), so the only things that must persist are (1) the cached results
from GitHub, Strava and Last.fm, and (2) the Strava refresh token, which Strava can rotate on refresh.
That's a handful of keys. The first draft used Redis because it assumed Vercel, which has no lasting
disk. Self-hosting (ADR 0002) gives us a disk.

## Decision
One SQLite file (`data/portfolio.db`, in a Docker volume), used through Node's built-in `node:sqlite`
module behind a tiny key-value wrapper in `src/server/store.ts`.

## Alternatives considered
- **Redis** (an in-memory key-value store, very fast, normally run as its own server): another
  service to run and secure for a few keys we read a few times an hour.
- **Postgres**: a full relational database. Great for apps with users and relations; here it would be
  another container, migrations and backups for a few rows.
- **A JSON file**: works, but SQLite handles concurrent writes and partial-write safety for free.
- **`better-sqlite3`**: the fallback if `node:sqlite` causes trouble; it needs a native build, which is
  fussier on ARM.

## Consequences
- No extra service. Backup is copying one file. Everything in it can be rebuilt.
- If the site ever needs real relational data (comments, a guestbook), revisit with a new ADR.
