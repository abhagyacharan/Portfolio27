# Phase 5: Launch preparation

Status: done 2026-12-08, the parts that need no owner input (owner waived the stop points,
2026-12-07). Launch waits on the owner: [launch-checklist.md](../launch-checklist.md).
Started: 2026-12-07
PRD: [../prd.md](../prd.md) §8, §10, §11 stage 5 · ADR: [0002](../adr/0002-self-host-docker-oracle.md),
[0010](../adr/0010-cloudflare-tunnel.md)

## 1. Goal

Everything for launch that can be built without the owner: the Open Graph image, metadata, security
headers, a performance pass with numbers, a phone-width pass, a no-index switch for staging, and the
production deploy guide plus a launch checklist of what only the owner can do (real content, domain,
secrets, the deploy itself).

## 2. In scope

### 2.1 Sharing and SEO (PRD §8)
- `src/app/opengraph-image.tsx` (Next's built-in `ImageResponse`, no new dependency): 1200×630, the
  room render (`public/room-preview.png`) on an ink ground with the name and role in Signal type, one
  blue field or signal accent. Per-project OG images reuse the same frame with the project title.
- `metadataBase` from `SITE_URL` read at build; the Dockerfile and compose file take `SITE_URL` as a
  build arg so the OG URLs are absolute and right (parked idea from phase 1).
- Canonical URLs, Twitter card, `robots` and `sitemap` already exist; check them.
- `NOINDEX=1` env: robots disallows everything and pages send `noindex` (staging), parked idea.

### 2.2 Security headers
- In `next.config.ts` `headers()`: `Content-Security-Policy` (self only, plus what Next needs;
  no third-party origins since fonts are self-hosted), `Referrer-Policy`, `X-Content-Type-Options`,
  `Permissions-Policy` (camera, mic, geolocation off), `frame-ancestors 'none'`. Test that the room,
  fonts and images still load with the CSP on.

### 2.3 Performance pass
- Measure with the production build and Playwright (no new dependency): LCP, CLS, JS bytes per route
  (from the build output), the room's frame time on desktop over ~5 s (a small `?perf` readout or a
  Playwright `requestAnimationFrame` probe). Goal: subpages ship no three.js, CLS ≈ 0, text visible
  under 1 s locally, the room ~60 fps on this laptop.
- Fix what the numbers point at (image sizes, font subsets, unused CSS, preload of the still).
- Record the numbers in the build log.

### 2.4 Phone pass
- Every page at 375×812 and Pixel 7: no horizontal scroll, tap targets ≥ 44px, the room sheet, the
  terminal and the menu work. Fix what's broken.

### 2.5 Deploy docs and launch checklist
- `deploy/production.md`: the Oracle ARM VM steps (Docker, compose, the tunnel, the env file, the
  data volume, updates, backups of `portfolio.db`, rollback), mirroring the staging guide.
- `docs/launch-checklist.md`: owner tasks in order: real content (PRD §10 table), email and profile
  links, resume PDF, project screenshots, secrets (GitHub token, Strava app and first refresh token,
  Last.fm key), Strava brand and API agreement check, domain (PRD Q1), production deploy, a real phone
  test, removing `NOINDEX`.

## 3. Out of scope
- Real content, the domain, and the production deploy: owner only (CLAUDE.md "Rules that need the
  owner's OK": servers and hosting).

## 4. Done when
- OG image renders at `/opengraph-image` and per project; CSP on with nothing broken; numbers
  recorded; phone pass clean; deploy guide and checklist written; checks and e2e pass.

## Build plan

Small enough for one session plus the reviewer (build-feature step 0): done directly by the
orchestrator, with the reviewer at the end.
