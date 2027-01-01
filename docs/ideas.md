# Ideas (parked)

Things worth doing some day, but not now. One line each, plus why it's interesting. When one gets
picked up, move it into the PRD (and an ADR if it needs a decision) and delete it here.

## Loose parts
- **Playing a picked record**: a 30-second preview, or a player from YouTube Music. Adds an outside service, so it
  needs the owner's OK and an ADR.
- **Pictures behind the footer**, one at random on each visit. Built and taken out again: they need to be about
  2800 px wide to look sharp there.
- **The hobby toys** (a watch on Hyderabad time, a getaway to drive, a target): liked one by one, a gimmick as a row.
  In a git stash on the owner's machine.
- **A part for the health insurance RAG** once it has something to show: a highlighted line of a policy.

## Content
- **Writing / notes** section once there are a few posts.

## Studio
- **Projects in the Studio**: their words, links and screenshots. With it, a project that has no demo yet should show a
  screenshot instead of "coming soon", so it can go up the day it is finished.
- **`/add-project`**: a Claude skill that asks which detail people know the app by and follows DESIGN.md §13, after the
  settings of a project's demo (about eight files now) are brought together in one place.
- **Keep an unfinished form** in the browser, so closing the tab loses nothing.

## Engineering
- **The page tests on GitHub too** (Playwright), once they are known to be steady on its machines. They measure motion, so a
  flaky one would hold up a ride.
- **Uptime check** pinging `/api/health` from the home server.
- **Privacy-friendly analytics** (self-hosted Umami or similar) if I ever want to know who visits.
- **Canonical URLs** (`alternates.canonical` per page): skipped in phase 5; the domain is in now, so they
  can be added.
- **Build warning when `SITE_URL` is blank** in a Docker build, so share URLs never silently point at
  localhost.
- **Stricter content schemas**: `.strict()` frontmatter so typos fail, slug checks on file names.
- **Playwright against the standalone server** (`node .next/standalone/server.js`) so e2e tests what
  ships, and no reuse of a running dev server.
- **Ask console / command palette** as a site-wide entry point.
  (Parked in phase 2.5.)
- **Respect `Retry-After` / `x-ratelimit-reset`** in the live-data backoff instead of a flat 5 minutes,
  and roll the "this year" totals over at New Year without waiting for a Strava refetch (phase 4
  review).

## The 3D room
Removed in phase 9 (ADR 0024). Its own ideas (walk mode, weather in the window, visitors in the room) went with it;
they are in this file's git history, and the room itself is in the history of `main` before that merge.
