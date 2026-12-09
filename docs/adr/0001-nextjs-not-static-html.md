# 0001. Next.js app, not a static HTML file

- Status: accepted
- Date: 2026-12-07

## Context
The prototype is one HTML file, and the site will mostly get small content edits. But v1 needs
subpages (projects, moves, music, now, about), and live data from GitHub, Strava and maybe Last.fm,
which needs secrets that cannot be in the browser.

## Decision
Build it as a Next.js (App Router, TypeScript) app. Pages are rendered on the server; the 3D room is
a client-side island loaded only on `/` and `/room`.

## Alternatives considered
- **Static HTML/JS files**: no place for secrets; every subpage repeats the header and styles; content
  is mixed into code. Fine for the prototype, painful to maintain.
- **Astro**: a strong fit for content sites with islands. Not chosen because Next.js is my working and
  resume stack, and the agent workflow is already tuned for it.
- **Vite + React SPA**: would still need a separate server for the live data, and loses server
  rendering for the text that recruiters read first.

## Consequences
- A build step and a Node server to run (handled by Docker, ADR 0002).
- Content edits are file edits plus a redeploy.
- Next.js upgrades need some care; read the installed version's docs before using an API.
