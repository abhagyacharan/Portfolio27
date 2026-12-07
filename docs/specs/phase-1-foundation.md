# Phase 1: Foundation

Status: building (plan approved 2026-12-07; design received)
Started: 2026-12-07
PRD: [../prd.md](../prd.md) §3, §4.1, §7, §8, §10, §11 stage 1 · Architecture: [../architecture.md](../architecture.md)

## 1. Goal

A real, deployable Next.js site with every page in place: the home page's text column, all subpages
with real or placeholder content, the look carried over from the prototype, a Docker image, and the
steps to run it on the home server (staging). The 3D room is **not** built yet. Its spot on the home
page shows a still image of the prototype room.

At the end of phase 1 the site would already work as a plain portfolio if phases 2–5 never happened.

## 2. In scope

### 2.1 Tooling
- Next.js 16 (App Router, `src/` directory), React 19, TypeScript strict, Tailwind CSS 4, ESLint,
  Prettier, Vitest, Playwright, pnpm. Scripts exactly as in CLAUDE.md **Commands**.
- `next.config.ts` with `output: 'standalone'`.
- `.claude/launch.json` gets a `web` entry for `pnpm dev` on port 3000 (keep `prototype`).

### 2.2 Look and feel (PRD §7)
- `src/styles/tokens.css`: colours, hairlines, glass (fill, border, blur, shadow), radii, the easing
  curve and durations, as CSS variables, exposed to Tailwind with `@theme`.
- Fonts via `next/font/google`: Geist (text), Geist Mono (labels), Instrument Serif italic (accents).
- Page background: the dark base with the two soft radial gradients (teal top-right, blue bottom-left).
- Shared UI in `src/components/ui/`: `GlassCard`, `Tag`, `PillLink`, `SectionHeading`
  (the mono uppercase label).
- `prefers-reduced-motion` respected globally.

### 2.3 Content (PRD §10, ADR 0003)
Files in `content/`, validated by Zod loaders in `src/content/`:

| File | Shape |
|---|---|
| `site.json` | name `{ accent: "Aela", rest: "Bhagya Charan" }`, role, location, about (short), email, links (github, linkedin, x), resume path, work[] (role, org, start, end, summary), education[] (degree, school, place, start, end) |
| `now.mdx` | frontmatter: `updated` (date), `status` (one line for the home page); body: the now list |
| `about.mdx` | frontmatter: `title`; body: the longer story |
| `music.json` | `onRepeat[]`: title, artist, kind (album/track), cover (path or url, optional), link (optional) |
| `projects/*.mdx` | frontmatter: title, slug (from file name), oneLiner, year, stack[], links { github?, live? }, featured (bool), order (number), placeholder (bool, optional); body: the write-up |

Initial content: real text from the old site and the prototype (Accenture, BVRIT, Mockr, CalorEase),
placeholders elsewhere, clearly marked (`placeholder: true` on projects; "Placeholder:" prefix in text).
Links that aren't known yet are `"#"` in `site.json`.

Loaders (`src/content/`): `getSite()`, `getNow()`, `getAbout()`, `getMusic()`, `getProjects()`
(sorted by `order`), `getFeaturedProjects()`, `getProject(slug)` (returns `null` if missing). MDX
bodies are rendered with `next-mdx-remote` (RSC). Invalid content throws with a message naming the file
and field. Unit tests cover valid files, a missing field, and an unknown slug.

### 2.4 Pages (PRD §3, §4.1)

| Route | Phase 1 content |
|---|---|
| `/` | Desktop: two columns as in the prototype. Left: the text column (PRD §4.1 items 1–8; "Off the clock" buttons link to `/moves`, `/music`, `/now`, `/about` for now). Right: `public/room-preview.png` (a still of the prototype room) with a small "The live room is being built" tag and a link to `/room`. Phone: text first, image below. |
| `/projects` | All projects as glass cards (title, one-liner, stack tags, year); placeholders shown dimmed. |
| `/projects/[slug]` | Title, one-liner, stack, links, MDX write-up. Static params for every project; unknown slug gives 404. |
| `/moves` | Intro ("Runs, walks and rides") and a placeholder state: "Live from Strava soon". No data yet. |
| `/music` | The curated on-repeat grid from `music.json` (cover or a gradient tile). |
| `/now` | The now list with its "updated" date. |
| `/about` | The about story, education, résumé link. |
| `/room` | Full-height room preview image with "The room is being built" and a link home. |
| `/api/health` | `GET` → `200 { "status": "ok" }`, no caching. |
| 404 | On-brand not-found page with a link home. |

Shared site chrome in `src/components/site/`: top nav on subpages (name, links to the pages, "Step into
the room" → `/room`), footer (links, "© year"), the home text column pieces.

Also: per-page `metadata` (title template `"%s · Aela Bhagya Charan"`, description), `sitemap.ts`,
`robots.ts`, favicon. `/photos` is **not** built (PRD Q2 still open).

### 2.5 Docker and staging (ADR 0002, 0010)
- `Dockerfile`: multi-stage (deps → build → run), `node:26-slim` (current LTS; if the tag is missing,
  use the newest even-numbered LTS and say so), pnpm, standalone output, runs as a non-root user,
  `HEALTHCHECK` on `/api/health`, `/app/data` declared as the volume for later SQLite.
- `deploy/compose.yaml`: one `web` service, `restart: unless-stopped`, port bound to
  `127.0.0.1:3000:3000` (only the local `cloudflared` reaches it), env file, named volume for `/app/data`.
- `deploy/deploy.md`: step-by-step for the home server: install Docker, clone, `docker compose up -d
  --build`, add a public hostname to a Cloudflare Tunnel pointing at `http://localhost:3000`, update,
  roll back, check health. Plus a short "building for the Oracle VM (arm64)" note with `docker buildx`.
- `README.md` (what it is, run locally, checks, deploy link) and `.env.example` (`SITE_URL` only for now).

### 2.6 Tests
- Vitest: content loaders (above), and any pure helper written.
- Playwright, desktop (1440×900) and phone (Pixel 7) projects, against `pnpm build && pnpm start`:
  home shows the name, role, work, projects and links without JavaScript-dependent steps; each nav
  link reaches its page; a project page renders its write-up; an unknown project slug shows the 404;
  `/api/health` returns ok; no console errors on any page.

### 2.7 Design (added 2026-12-07)
The subpages follow the owner's Claude Design canvas, saved in
[`docs/design/claude-design/`](../design/claude-design/README.md) (read its README first). Rules for
turning it into code:
- Values map onto tokens in `src/styles/tokens.css`; a design value with no token gets a new token
  (for example `--line-strong: rgba(255,255,255,.16)` for hover borders), never a hex in a component.
- Mono labels use `--muted`, not `--dim` (accessibility; the shared `SectionHeading` changes too).
- Prose (MDX write-ups, About) is 17px / 1.7 in a 680px column; UI text 15px / 1.6.
- Words come from `content/`, not from the design: the design's copy is a suggestion. Page headings,
  kickers and intros live in a new `content/pages.json`. The design's "This portfolio" project card
  becomes a new `content/projects/this-portfolio.mdx`; `[Bracketed]` facts stay as placeholders.
- The home page is not in the canvas: it follows the prototype's text column, using the same chrome
  pieces where they fit (footer links, pills, tags).

## 3. Out of scope (later phases)
The 3D room and anything live (phase 2–4), the terminal, time-of-day lighting, SQLite code, Strava /
GitHub / Last.fm, `/photos`, real final content (phase 5), production deploy on the Oracle VM
(phase 5), CI.

## 4. Decisions taken by default (owner can override at stop point 1)
- **D1. Placeholder content is fine for phase 1.** Real final text comes in phase 5; anything known
  (old site, prototype) is used now.
- **D2. No `/photos` page yet** (PRD Q2 open). Added when there are photos.
- **D3. Staging deploy is run by the owner** on the home server using `deploy/deploy.md`; Claude
  verifies the image builds and runs locally with Docker (laptop, x86_64). Claude has no access to the
  home server.
- **D4. Room preview image** is a screenshot of `prototype/index.html` (1600×1000), taken with
  Playwright and saved to `public/room-preview.png`.

## 5. Done when (phase level)
- All checks in CLAUDE.md pass, and `pnpm test:e2e` passes on desktop and phone.
- `docker build` succeeds and the container serves the site with a healthy health check.
- The site looks like the prototype's text side (tokens, fonts, glass) at 375 px and 1440 px.
- Owner has the deploy steps for staging.

---

## Build plan

Order: **wp1** alone → **wp2** and **wp4** in parallel (worktrees) → **wp3** → **wp5**.

### wp1: Scaffold and design foundation
Model: sonnet
Depends on: none
Files: `package.json`, `pnpm-lock.yaml`, `next.config.ts`, `tsconfig.json`, `eslint.config.mjs`,
`.prettierrc`, `.prettierignore`, `vitest.config.ts`, `playwright.config.ts`, `postcss.config.mjs`,
`next-env.d.ts`, `src/app/layout.tsx`, `src/app/page.tsx` (temporary stub), `src/app/globals.css`,
`src/styles/tokens.css`, `src/components/ui/*`, `public/favicon.ico` (or `src/app/icon.svg`),
`.claude/launch.json`, `.gitignore` (only if a tool needs an entry).
Do: §2.1 and §2.2. Install every dependency phase 1 needs, so later packages add none: next, react,
react-dom, typescript, @types/*, tailwindcss + @tailwindcss/postcss, eslint + eslint-config-next,
prettier (+ prettier-plugin-tailwindcss), vitest, @playwright/test, zod, gray-matter, next-mdx-remote,
server-only. Root layout loads fonts, applies tokens and the gradient background. Shared UI components
are typed, small, and styled from tokens. Stub home page renders the name using the components.
Playwright config has the two projects and a `webServer` running `pnpm build && pnpm start`.
Done when: `pnpm dev` serves the stub; typecheck, lint, format:check, test (an empty-but-passing
Vitest run or one tiny token test) all pass; `pnpm build` passes; the stub uses the fonts and gradient.
Out of scope: content files and loaders, real pages, Docker.

### wp2: Content layer
Model: sonnet
Depends on: wp1
Files: `content/**`, `src/content/**` (schemas, loaders, MDX renderer helper, `*.test.ts`).
Do: §2.3. Content files with the initial content. Zod schemas and the loader functions listed there,
`server-only`, reading from `process.cwd()/content`. An `<Mdx source=… />` server component (or a
`renderMdx()` helper) in `src/content/` that renders MDX with token-styled elements.
Done when: loaders return typed data for every file; invalid content throws naming file + field;
unit tests for valid, missing field, unknown slug, project ordering; all checks pass.
Out of scope: pages and components that display content.

### wp3: Pages and site chrome
Model: opus (design-heavy: carries the prototype's look into real pages)
Depends on: wp1, wp2
Files: `src/app/**` (all routes in §2.4, `not-found.tsx`, `sitemap.ts`, `robots.ts`, `api/health/route.ts`;
replaces the stub `page.tsx`), `src/components/site/**`.
Do: §2.4, matching the prototype's text column (`prototype/index.html`) for the home page and PRD §7
for subpages. Routes stay thin: they call loaders and compose components. Use `public/room-preview.png`
by path (wp5 creates the real image; until then a neutral placeholder file is fine).
Done when: every route renders with the content from wp2; home works at 375 px and 1440 px; keyboard
focus is visible; metadata, sitemap and robots are present; unknown slug → 404; health returns ok;
all checks and `pnpm build` pass.
Out of scope: e2e tests, the room, Docker.

### wp4: Docker and deploy docs
Model: sonnet
Depends on: wp1
Files: `Dockerfile`, `.dockerignore`, `deploy/compose.yaml`, `deploy/deploy.md`, `README.md`,
`.env.example`.
Do: §2.5. Verify locally: `docker build -t portfolio27 .` and run it; the health check turns healthy
and `/` returns 200 (with wp1's stub page at this point).
Done when: image builds, container runs as non-root, health check healthy, compose file valid
(`docker compose -f deploy/compose.yaml config`), deploy.md covers install → run → tunnel hostname →
update → roll back → arm64 build.
Out of scope: app code, CI, the Oracle VM.

### wp5: End-to-end tests and room preview image
Model: sonnet
Depends on: wp3 (and wp4 merged)
Files: `tests/e2e/**`, `public/room-preview.png`.
Do: §2.6 Playwright tests; D4 screenshot of the prototype saved as the preview image.
Done when: `pnpm test:e2e` passes on both projects; the preview image shows the prototype room
(no text column, room only, ~1600×1000, under 400 KB); all checks pass.
Out of scope: changing pages (report page bugs instead of fixing them outside the brief).
