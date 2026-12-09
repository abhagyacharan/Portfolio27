# Architecture

How the portfolio is built, and why it is built that way. For what it does, see [prd.md](prd.md).
For individual decisions and the alternatives considered, see [adr/](adr/).

---

## 1. The shape of it

It's a small site, so the architecture is small too: **one Next.js app in one Docker container**, with
one SQLite file for the few things that must survive a restart. No microservices, no queue, no
separate API server, no Postgres.

```
                 visitor's browser
     ┌──────────────────────────────────────────────┐
     │  HTML from the server (text, pages)          │
     │  + room bundle (React Three Fiber), loaded   │
     │    on demand, only when the room opens       │
     └───────────────┬──────────────────────────────┘
                     │ HTTPS
     ┌───────────────▼──────────────────────────────┐
     │ Cloudflare  (HTTPS, caching, hides the IP)   │
     └───────────────┬──────────────────────────────┘
                     │ Cloudflare Tunnel (outgoing from the VM; no open ports)
     ┌───────────────▼──────────────────────────────┐   Oracle Cloud VM (Ampere ARM, 2 OCPU, 12 GB)
     │ cloudflared  (shared with the other app)     │
     └───────────────┬──────────────────────────────┘
                     │ http://localhost:3000
     ┌───────────────▼──────────────────────────────┐
     │ Next.js container (Node, standalone build)   │
     │                                              │
     │  src/app        pages, rendered on server    │
     │  src/content    reads content/ (MDX, JSON)   │
     │  src/server     live data ──────────────┐    │
     │                    │                    │    │
     │                    ▼                    │    │
     │            data/portfolio.db (SQLite)   │    │
     │            cache + Strava token         │    │
     └─────────────────────────────────────────┼────┘
                                               │ a few calls an hour, never per visitor
                     ┌─────────────┬───────────┴──────┬──────────────┐
                     ▼             ▼                  ▼              ▼
                  GitHub        Strava       ListenBrainz (optional)   (nothing else)
```

### Request flow

1. A visitor opens `/`. Next.js renders the text column and the page shell on the server, so the text
   is there immediately.
2. Live values (latest commit, music, Moves totals) come from `src/server/`. Each source checks its
   cached copy in SQLite. If it's fresh, it's used. If it's stale, the cached copy is still returned
   and a refresh starts in the background (stale-while-revalidate). If there's nothing at all, the
   fallback is used.
3. The room bundle loads only when it is wanted (preloaded when a visitor hovers or focuses a way
   into the room, or on idle on home). The room is an overlay of the `(site)` layout (ADR 0017): the
   layout passes its live values and panels as props (no extra API round trip) and its time of day from the browser clock, converted to Asia/Kolkata.
4. Clicking an object updates the Zustand store. The canvas (camera, highlight) and the HTML overlay
   (panel, hotspots, terminal) both read from the store.

### Why no cron job

Every source refreshes itself when someone visits and its cache is older than its limit (10 minutes
for GitHub, 1 minute for music, 1 hour for Strava). On a personal site that is plenty: if nobody
visits, nothing needs refreshing. It means one fewer moving part to run and monitor. See ADR 0005.

---

## 2. Tech stack

| Layer | Library | What it does here | Why this one |
|---|---|---|---|
| Framework | **Next.js** (App Router) | Pages, server rendering, route handlers, image optimisation | Server-side fetching with caching, subpages, my resume stack (ADR 0001) |
| UI | **React**, **TypeScript** (strict) | Components, types | Standard; types catch content and API mistakes |
| Styling | **Tailwind CSS** + CSS variables | Layout and tokens (colours, glass, radii) | Fast to change; tokens keep the look consistent |
| Fonts | `next/font` with Geist, Geist Mono, Instrument Serif | Self-hosted fonts, no layout shift | Same fonts as the prototype |
| 3D | **three**, **@react-three/fiber**, **@react-three/drei** | The room as React components; drei gives camera controls, `Html` labels, helpers | The prototype is Three.js already; R3F makes it composable (ADR 0006) |
| 3D effects | **@react-three/postprocessing** (optional) | Bloom for glowing screens (not used: the light room needs none) | Only if it stays within the 60 fps budget |
| State | **Zustand** | Room state shared by canvas and HTML: focused object, panel, terminal, time-of-day override | Tiny, works inside and outside the R3F tree |
| Content | **MDX** (`next-mdx-remote`), JSON, **gray-matter**, **Zod** | Project write-ups, about, now; structured lists; validation at build | Content stays in files; a typo fails the build instead of the page (ADR 0003) |
| Live data | `fetch` + **SQLite** via Node's built-in `node:sqlite` | Calls GitHub, Strava, ListenBrainz; caches results and stores the Strava token | One file, no extra server, no native build on ARM (ADR 0004) |
| Routes | Hand-written polyline decoder (`src/lib/live/route.ts`) | Decodes Strava route lines for the SVG map | A few lines; no dependency needed (ADR 0007) |
| Tests | **Vitest**, **Playwright** | Unit tests for pure logic; end-to-end tests on desktop and phone | Fast; Playwright covers the room's click flow and mobile layout |
| Quality | **ESLint**, **Prettier** | Lint and format | Standard |
| Packages | **pnpm** | Install and scripts | Fast, strict; matches the agent workflow |
| Runtime | **Node.js** (current LTS) in **Docker** | Runs the standalone Next.js build | Same image on laptop, home server and Oracle VM (ADR 0002) |
| Edge | **Cloudflare Tunnel** (`cloudflared`) | HTTPS, routing the domain to the container, caching | Already running on the VM for the other app; no open ports or certificates (ADR 0010) |

Not used, on purpose: Redis, Postgres, a CMS, a state library bigger than Zustand, a map tiles service,
analytics.

---

## 3. Repo layout, and why

```
Portfolio27/
├─ CLAUDE.md                 working agreement for Claude and for me
├─ README.md                 what it is, how to run, how to deploy
├─ Dockerfile                builds the standalone image (multi-arch, ARM first)
├─ .env.example              every env variable, with a comment
│
├─ content/                  WHAT THE SITE SAYS
│  ├─ site.json              name, role, links, email, resume path
│  ├─ now.mdx                now lines (also the status line and corkboard)
│  ├─ about.mdx
│  ├─ music.json             curated "on repeat" list
│  ├─ photos.json            (if there's a photos section)
│  └─ projects/
│     └─ mockr.mdx           one file per project: frontmatter + write-up
│
├─ public/                   static files served as-is
│  ├─ images/  photos/  resume.pdf  room-fallback.png  og.png
│
├─ src/
│  ├─ app/                   ROUTES ONLY
│  │  ├─ layout.tsx  page.tsx  globals.css (imports styles/)
│  │  ├─ (site)/: page.tsx (Work)  projects/[slug]/  life/  life/[slug]/  now/  room/
│  │  └─ api/            health, track (the live now-playing line), cover/[release] (album covers)
│  ├─ proxy.ts               per-request headers (X-Robots-Tag when NOINDEX=1)
│  ├─ components/            SHARED UI
│  │  ├─ site/               nav, footer, text column, section rows
│  │  └─ ui/                 glass card, pill button, tag
│  ├─ room/                  EVERYTHING 3D
│  │  ├─ Room.tsx            canvas, camera, lights; the one entry point
│  │  ├─ store.ts            Zustand store
│  │  ├─ objects/            GamingDesk, Motorcycle, Road, RecordPlayer, Corkboard, Shelf, WallMap, Props
│  │  ├─ lighting/           time-of-day presets and blending
│  │  ├─ overlay/            Hotspots.tsx, Panel.tsx, panel contents per object
│  │  ├─ terminal/           Terminal.tsx, data.ts (the virtual file tree); shell logic in src/lib/terminal/
│  │  └─ fallback/           no-WebGL image with labels
│  ├─ content/               LOADERS: read content/, validate with Zod, return typed data
│  ├─ server/                SERVER-ONLY: env.ts, db.ts (SQLite), swr.ts, github.ts, strava.ts, listenbrainz.ts
│  ├─ lib/                   PURE HELPERS: room/, live/ (format, route, totals), terminal/ (+ tests)
│  └─ styles/                tokens.css (colours, glass, motion)
│
├─ tests/e2e/                Playwright: home text, room click flow, terminal, subpages, phone
├─ deploy/                   compose.yaml, tunnel hostname notes, deploy.md (step-by-step)
├─ docs/                     prd, architecture, adr/, specs/, build-log, ideas, templates/
├─ prototype/                the original one-file prototype (frozen)
└─ .claude/                  agents/, skills/, launch.json
```

### Why it's split this way

- **`content/` is separate from `src/`.** You said you'll mostly make small changes. Nearly all of
  those are content: a new project, a new "now" line, a new album. Keeping content in its own folder
  means those edits never touch code, and you can see at a glance where to make them.
- **`src/app/` holds routes only.** Next.js turns every file in `app/` into a URL, so mixing logic in
  there makes it hard to see the site map. Keeping it thin means the folder *is* the site map.
- **`src/room/` holds all the 3D.** The room is the heaviest, most experimental part. Putting all of it
  in one folder means (1) it's code-split and never slows the other pages, (2) you can rework it
  without touching the rest of the site, and (3) walk mode later is a new folder inside it, not a
  rewrite.
- **`src/server/` holds anything secret.** Every file there imports `server-only`, so the build fails
  if one is ever imported into browser code. That's a hard guarantee that tokens never ship to
  visitors, not just a convention.
- **`src/content/` sits between `content/` and pages.** Pages never read files directly. They ask a
  loader, which validates with Zod. A missing field in a project file then fails the build with a
  clear message instead of showing a broken card.
- **`src/lib/` is pure functions.** Time-of-day maths, route trimming and the terminal parser have no
  React and no I/O, so they're quick to test and the tests are the documentation.
- **`deploy/` is separate from the app.** Server config (compose, tunnel settings) changes for different reasons
  than the app does, and the same image runs on the laptop, the home server and the VM.
- **`docs/` is where decisions live.** The code shows *what*; the docs show *why*. A year from now,
  ADRs are what stop "why did I do it this way?" from turning into a rewrite.
- **`prototype/` is kept, frozen.** It's the reference for look and feel, and it's useful to compare
  against while porting. It isn't built or deployed.

---

## 4. Environments

| Environment | Where | Used for |
|---|---|---|
| Local | Laptop, `pnpm dev` | Everyday work |
| Staging | Home server, Docker, its own Cloudflare Tunnel | Testing a full build on real hardware before it goes public |
| Production | Oracle Cloud VM (Ampere ARM, 2 OCPU, 12 GB), Docker, existing Cloudflare Tunnel | The public site |

**Capacity:** the VM is far more than enough. The server only sends HTML and static files, and the 3D
runs in the visitor's browser. A Next.js standalone server uses roughly 150–300 MB of memory, so it
sits comfortably next to the other app on the VM.

**Deploy (v1, kept simple):** build the image (on the VM, or in GitHub Actions for `linux/arm64`), then
`docker compose up -d` on the server. Step-by-step in `deploy/deploy.md`, written in phase 1.
Automated deploys can come later (see [ideas.md](ideas.md)).

**Going live:** add a public hostname for the portfolio's domain to the VM's existing tunnel, pointing
at the container. No firewall changes: the tunnel connects outward, so ports 80 and 443 can stay
closed (closing them is safer). The domain's DNS must be on Cloudflare.

---

## 5. Data and storage

| Data | Where | Changes how |
|---|---|---|
| Site text, projects, now, about, music list | `content/` files, in git | Edit and push |
| Images, resume | `public/`, in git | Edit and push |
| Live-data cache (commit, track, Moves totals and routes) | SQLite `data/portfolio.db`, in a Docker volume | Refreshed by the app |
| Strava refresh token | Same SQLite file | Rotated by the app when Strava issues a new one |
| Secrets (GitHub token, Strava client id and secret; the ListenBrainz username is not secret) | `.env.local` / server env file | By hand |

The SQLite file holds only things that can be rebuilt. Losing it means one Strava re-authorisation
and an empty cache for a minute. Backing it up is copying one file.
