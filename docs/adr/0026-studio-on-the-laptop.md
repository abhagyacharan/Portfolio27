# 0026. A Studio on the owner's computer for rides and trips

- Status: accepted
- Date: 2026-12-31

## Context
Adding a ride meant writing front matter by hand, resizing and naming photos, and working out their order in a text file.
The owner wants a form instead, without giving up content in files (ADR 0003).

## Decision
`pnpm studio` runs the same Next.js app on `localhost` with extra pages that write `content/rides/` and `public/rides/`
and can commit and push them. Its routes end in `.studio.tsx`, which are pages only when `STUDIO=1`, so the site
that is built and deployed does not contain them. `sharp` (a dev dependency) prepares the photos.

## Alternatives considered
- **An admin page on the live site**: works from a phone, but needs sign-in, uploads, storage outside the image and backups,
  for a few entries a year, and it puts something to break into on a site that has nothing of the kind.
- **A headless CMS**: another account and service (ADR 0003).
- **A separate desktop app**: another thing to build and keep up, and it could not show the real pages.

## Consequences
- The preview is the site itself, and the form uses the site's own schema: what it saves always builds.
- Files stay the source of truth. Editing them by hand still works.
- It only works on a computer with this repo and a sign-in to GitHub.
- It writes files and pushes, so it listens on `localhost` only and refuses requests from other sites
  (`src/server/studio/guard.ts`).
- It builds into `.next-studio` with `tsconfig.studio.json`, so it can run beside `pnpm dev`.
- Projects are not in it yet: their demos are code (docs/ideas.md).
