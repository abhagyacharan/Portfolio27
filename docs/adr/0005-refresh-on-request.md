# 0005. Refresh live data on request (stale-while-revalidate); no cron

- Status: accepted
- Date: 2026-12-07

## Context
Live data must stay reasonably fresh without calling outside APIs on every visit (rate limits,
speed), and without adding a scheduler to run and monitor.

## Decision
Each source in `src/server/` has a freshness limit (GitHub 10 min, music 1 min, Strava 1 h). On a
request it returns the cached value; if that value is stale, it returns it anyway and starts one
background refresh (guarded so only one refresh runs at a time). With no cache at all, it uses the
fallback.

## Alternatives considered
- **Cron or a scheduler** (host cron, a sidecar container): fresher data with no visitors, but one
  more moving part, for a site where freshness only matters when someone is looking.
- **Fetch on every request**: slow, and burns API rate limits.

## Consequences
- The first visitor after a quiet spell sees data up to one limit old; the next visitor sees fresh data.
- The refresh logic (`src/server/swr.ts`) needs tests for stale, missing and failing sources.
