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
     │  + a small script for the loose parts and    │
     │    the demos                                 │
     └───────────────┬──────────────────────────────┘
                     │ HTTPS
     ┌───────────────▼──────────────────────────────┐
     │ Cloudflare  (HTTPS, caching, hides the IP)   │
     └───────────────┬──────────────────────────────┘
                     │ Cloudflare Tunnel (outgoing from the VM; no open ports)
     ┌───────────────▼──────────────────────────────┐   Oracle Cloud VM (Ampere ARM, 2 OCPU, 12 GB)
     │ cloudflared  (shared with the other app)     │
     └───────────────┬──────────────────────────────┘
                     │ http://localhost:3001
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

1. A visitor opens `/`. Next.js renders the whole page on the server, so the text
   is there immediately.
2. Live values (commit calendar, music, Moves totals) come from `src/server/`. Each source checks its
   cached copy in SQLite. If it's fresh, it's used. If it's stale, the cached copy is still returned
   and a refresh starts in the background (stale-while-revalidate). If there's nothing at all, the
   fallback is used.
3. In the browser, `LooseParts` measures each part's place in the hero and its slot in its app, then
   moves it between the two as the page scrolls. It sets transforms directly, without re-rendering
   React, and sleeps when nothing moves. Without JavaScript, or with reduced motion, every part is
   already in its slot.
4. The demos inside the apps are small client components with their own state. They call nothing and
   save nothing.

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
| Styling | **Tailwind CSS** + CSS variables | Layout and tokens (colours, spacing, easing) | Fast to change; tokens keep the look consistent |
| Fonts | `next/font` with Host Grotesk (and Big Shoulders inside Trackr's demo) | Self-hosted fonts, no layout shift | One clear face at every size (ADR 0024) |
| Motion | CSS scroll-driven animations and one spring loop (`src/lib/loose.ts`) | The loose parts and everything that moves | No library needed; the page is complete without it (ADR 0024) |
| Content | **MDX** (`next-mdx-remote`), JSON, **gray-matter**, **Zod** | Project and trip write-ups; structured lists; validation at build | Content stays in files; a typo fails the build instead of the page (ADR 0003) |
| Live data | `fetch` + **SQLite** via Node's built-in `node:sqlite` | Calls GitHub, Strava, ListenBrainz; caches results and stores the Strava token | One file, no extra server, no native build on ARM (ADR 0004) |
| Routes | Hand-written polyline decoder (`src/lib/live/route.ts`) | Decodes Strava route lines for the SVG map | A few lines; no dependency needed (ADR 0007) |
| Tests | **Vitest**, **Playwright** | Unit tests for pure logic; end-to-end tests on desktop and phone | Fast; Playwright covers the parts, the demos and mobile layout |
| Quality | **ESLint**, **Prettier** | Lint and format | Standard |
| Packages | **pnpm** | Install and scripts | Fast, strict; matches the agent workflow |
| Runtime | **Node.js** (current LTS) in **Docker** | Runs the standalone Next.js build | Same image on laptop, home server and Oracle VM (ADR 0002) |
| Edge | **Cloudflare Tunnel** (`cloudflared`) | HTTPS, routing the domain to the container, caching | Already running on the VM for the other app; no open ports or certificates (ADR 0010) |

Not used, on purpose: Redis, Postgres, a CMS, a state library, an animation library,
3D, a map tiles service, analytics.

---

## 3. Repo layout, and why

```
Portfolio27/
├─ CLAUDE.md                 working agreement for Claude and for me
├─ README.md                 what it is, how to run, how to deploy
├─ PRODUCT.md  DESIGN.md     who it is for; the design system
├─ Dockerfile                builds the standalone image (multi-arch, ARM first)
├─ .env.example              every env variable, with a comment
│
├─ content/                  WHAT THE SITE SAYS
│  ├─ site.json              name, role, links, email, resume path
│  ├─ pages.json             every label, heading and button
│  ├─ demos.json             the words and numbers inside the app demos
│  ├─ music.json             curated "on repeat" list
│  ├─ rides/                 one file per ride or trip
│  └─ projects/
│     └─ mockr.mdx           one file per project: frontmatter + write-up
│
├─ public/                   static files served as-is
│  ├─ projects/  rides/  resume.pdf
│
├─ src/
│  ├─ app/                   ROUTES ONLY
│  │  ├─ layout.tsx  page.tsx  globals.css (imports styles/)
│  │  ├─ (site)/: page.tsx (Work)  projects/[slug]/  life/  life/[slug]/
│  │  ├─ studio/             *.studio.tsx: pages only in `pnpm studio`, never on the site (ADR 0026)
│  │  └─ api/            health, track (the live now-playing line), cover/[release] (album covers)
│  ├─ proxy.ts               per-request headers (X-Robots-Tag when NOINDEX=1)
│  ├─ components/            UI BY AREA
│  │  ├─ shell/              header, footer, theme
│  │  ├─ parts/              the loose parts, and each app's demo
│  │  └─ work/  life/  project/  live/  og/  studio/
│  ├─ content/               LOADERS: read content/, validate with Zod, return typed data
│  ├─ server/                SERVER-ONLY: env.ts, db.ts (SQLite), swr.ts, github.ts, strava.ts, listenbrainz.ts, studio/ (files, photos, git)
│  ├─ lib/                   PURE HELPERS: loose, demos, tools, timeline, song, dates, theme, rides/ (the photo wall), live/ (format, route, totals) (+ tests)
│  └─ styles/                tokens.css (paper, ink, the apps' colours, motion)
│
├─ tests/e2e/                Playwright: Work, Life, the loose parts and demos, phone
├─ scripts/                  starts the Studio, makes its desktop shortcut
├─ .github/workflows/        ci.yml (checks), image.yml (builds the image after them)
├─ deploy/                   compose files, systemd/ (the timer on the VM), deploy guides
├─ docs/                     prd, architecture, adr/, specs/, build-log, ideas, templates/
├─ prototype/                the original one-file prototype (frozen)
└─ .claude/                  agents/, skills/, launch.json
```

### Why it's split this way

- **`content/` is separate from `src/`.** You said you'll mostly make small changes. Nearly all of
  those are content: a new project, a new line under Currently, a new album. Keeping content in its own folder
  means those edits never touch code, and you can see at a glance where to make them.
- **`src/app/` holds routes only.** Next.js turns every file in `app/` into a URL, so mixing logic in
  there makes it hard to see the site map. Keeping it thin means the folder *is* the site map.
- **`src/components/parts/` holds the demos.** Each file is one app: its parts and the piece of it that
  works here. Adding a project's demo means one new file and one block in `content/demos.json`.
- **`src/server/` holds anything secret.** Every file there imports `server-only`, so the build fails
  if one is ever imported into browser code. That's a hard guarantee that tokens never ship to
  visitors, not just a convention.
- **`src/content/` sits between `content/` and pages.** Pages never read files directly. They ask a
  loader, which validates with Zod. A missing field in a project file then fails the build with a
  clear message instead of showing a broken card.
- **`src/lib/` is pure functions.** The paths of the parts, the photo wall, route trimming and formatting have no
  React and no I/O, so they're quick to test and the tests are the documentation.
- **`deploy/` is separate from the app.** Server config (compose, tunnel settings) changes for different reasons
  than the app does, and the same image runs on the laptop, the home server and the VM.
- **`docs/` is where decisions live.** The code shows *what*; the docs show *why*. A year from now,
  ADRs are what stop "why did I do it this way?" from turning into a rewrite.
- **`prototype/` is kept, frozen.** It's where the project started (the 3D room); nothing uses it. It isn't
  built or deployed.

---

## 4. Environments

| Environment | Where | Used for |
|---|---|---|
| Local | Laptop, `pnpm dev` | Everyday work |
| Staging | Home server, Docker, its own Cloudflare Tunnel | Testing a full build on real hardware before it goes public |
| Production | Oracle Cloud VM (Ampere ARM, 2 OCPU, 12 GB), Docker, existing Cloudflare Tunnel | The public site |

**Capacity:** the VM is far more than enough. The server only sends HTML, images and a
little script. The container idles near 120 MB and is capped at 512 MB, so it cannot crowd out the other
apps on the VM.

**Deploy:** push to `main` → the checks run on GitHub → GitHub builds the arm64 image, tries it and pushes it to GHCR →
a systemd timer on the VM pulls it every 2 minutes and restarts the container. Nothing reaches into the VM, and GitHub
holds no key to it (ADR 0027). Step by step: `deploy/production.md` (and `deploy/deploy.md` for staging).

**The domain:** abhagyacharan.xyz is a public hostname on the VM's existing tunnel, pointing at the
container's port (3001). No firewall changes: the tunnel connects outward, so ports 80 and 443 can stay
closed (closing them is safer). The domain's DNS must be on Cloudflare.

---

## 5. Data and storage

| Data | Where | Changes how |
|---|---|---|
| Site text, projects, rides, music list | `content/` files, in git | Edit and push |
| Images, resume | `public/`, in git | Edit and push |
| Live-data cache (commit calendar, track, Moves totals and routes) | SQLite `data/portfolio.db`, in a Docker volume | Refreshed by the app |
| Strava refresh token | Same SQLite file | Rotated by the app when Strava issues a new one |
| Secrets (GitHub token, Strava client id and secret; the ListenBrainz username is not secret) | `.env.local` / server env file | By hand |

The SQLite file holds only things that can be rebuilt. Losing it means one Strava re-authorisation
and an empty cache for a minute. Backing it up is copying one file.
