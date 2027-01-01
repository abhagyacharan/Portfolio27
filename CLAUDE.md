# CLAUDE.md: Portfolio27

The working agreement for this repo: what it is, where things are, how to build, and when to ask.
Claude reads it at the start of every session. Keep it short. Details live in `docs/`, and this file
points to them.

## What this is

The personal portfolio of Aela Bhagya Charan (full-stack developer, Hyderabad). There are two parts:

- **The site**: two tabs: Work (`/`: intro, projects, tools, path, what I believe,
  commit history, currently) and Life (`/life`: rides and trips, music, off the clock). The `/now` page was dropped; `/now` redirects to Currently on Work.
- **Loose parts**: one detail from each app floats around the name and flies into a small working demo of
  that app as you scroll; Life does the same with photographs. No 3D (the owner turned it down). Live
  details are real (GitHub commit history, music, Strava when it is on).

The text is always enough on its own. The motion only takes things away and brings them back.

- Product (what and why): [docs/prd.md](docs/prd.md)
- Architecture (how, and why the repo looks like this): [docs/architecture.md](docs/architecture.md)

## Status

- **Current phase:** 9 done (Loose parts, ADR 0024). The owner merges `feat/clean-redesign` and deploys it;
  what to check is in `docs/launch-checklist.md`
- **Live at:** abhagyacharan.xyz (`deploy/production.md`)
- **Deploys:** pushing to `main` deploys by itself (ADR 0027), once the VM is moved over (`docs/launch-checklist.md`)
- **Last updated:** 2026-12-31

## Phases

Build history at a glance. Details, notes and lessons are in [docs/build-log.md](docs/build-log.md).
"Time taken" is the active working time, roughly, not calendar time.

| # | Phase | Goal | Status | Started | Finished | Time taken |
|---|---|---|---|---|---|---|
| 0 | Planning | Prototype, PRD, architecture, ADRs, agent setup | done | 2026-12-07 | 2026-12-07 | ~3 h |
| 1 | Foundation | Next.js app, tokens, content files, all pages with real or placeholder content, Docker, staging deploy | done (staging deploy pending) | 2026-12-07 | 2026-12-07 | ~5 h |
| 2 | The room | Prototype ported to React Three Fiber, new objects, panels, hotspots, fallbacks | done | 2026-12-07 | 2026-12-07 | ~4 h |
| 2.5 | Design refresh | Signal design system on a dashed box grid for the text site; room unchanged | done | 2026-12-07 | 2026-12-08 | ~5 h |
| 3 | Live room | Time-of-day lighting, terminal | done | 2026-12-07 | 2026-12-08 | ~3 h |
| 4 | Live data | GitHub, Strava, music | done | 2026-12-07 | 2026-12-08 | ~4 h |
| 5 | Launch | Real content, phone test, performance, OG image, production deploy, domain | done (owner launch tasks pending) | 2026-12-08 | 2026-12-08 | ~3 h |
| 6 | Home, rides, room in Signal | Home as the about page, rides on Moves, full-screen light room with a motorcycle, terminal shell | done | 2026-12-08 | 2026-12-08 | ~3.5 h |
| 7 | Smooth room, dark mode | Room as an overlay zoomed in and out in place, one persistent nav, dark mode, timeline, image footer | done | 2026-12-08 | 2026-12-09 | ~3 h |
| 8 | Work and Life | Two tabs (Work at `/`, Life at `/life`), copy from an owner interview, room from the header button | done | 2026-12-09 | 2026-12-10 | ~4 h |
| 9 | Loose parts | Clean redesign without 3D: parts that fly into working demos, Life in photographs; the room and terminal removed (ADR 0024) | done (owner merges and deploys) | 2026-12-26 | 2026-12-27 | two days |

## Stack

Next.js (App Router) · React · TypeScript (strict) · Tailwind CSS · Radix (dialog) + lucide icons ·
MDX + JSON content validated with Zod · SQLite (`node:sqlite`) for live-data cache · Vitest · Playwright ·
pnpm · Docker on an Oracle Cloud ARM VM, image built by GitHub Actions and pulled from GHCR, served through a Cloudflare Tunnel. Each choice and why: [docs/adr/](docs/adr/).

## Repo layout

```
content/      what the site says (edit these to change text, projects, music, now)
src/app/      routes only, kept thin
src/components/ UI by area: shell, parts (loose parts and app demos), work, life, project, live
src/content/  loads and validates content/ files
src/server/   anything with secrets or network calls (live data, SQLite); server-only
src/lib/      pure helpers with unit tests
scripts/      starts the Studio and makes its desktop shortcut
.github/      the checks and the image build on GitHub
public/       images, resume
tests/e2e/    Playwright tests
deploy/       compose files, the VM's timer, deploy steps
docs/         PRD, architecture, ADRs, specs, build log, ideas
prototype/    the original one-file prototype; frozen reference, not shipped
.claude/      agents, skills, preview config
```

The "why" for each folder is in [docs/architecture.md §3](docs/architecture.md#3-repo-layout-and-why).

## Commands

Available from phase 1. Use pnpm.

```
pnpm dev              # local dev server
pnpm studio           # the Studio: add and edit rides and trips (docs/studio.md)
pnpm build            # production build
pnpm typecheck        # tsc --noEmit
pnpm lint             # eslint
pnpm format:check     # prettier --check (fix: pnpm exec prettier --write <files>)
pnpm test             # vitest unit tests
pnpm test:e2e         # playwright (desktop + phone); use --workers=2 (--workers=1 against the dev server)
```

**Checks** (every change must pass before it is called done): `pnpm typecheck && pnpm lint && pnpm format:check && pnpm test`.
Run `pnpm test:e2e` too for anything that changes a page.

**Parallel agents:** there is no database in tests (SQLite tests use a temp file), so parallel
worktrees need no isolation beyond their own folder.

## Conventions

- TypeScript strict; no `any` without a comment saying why.
- **Next.js 16 differs from older versions.** Before using a Next API you are not sure of, read the
  guide in `node_modules/next/dist/docs/`. TypeScript is pinned to 6.x until typescript-eslint supports 7.
- **Routes are thin.** `src/app/**` composes components and loads data; logic lives elsewhere.
- **Secrets stay on the server.** Anything reading `process.env` (except `NEXT_PUBLIC_*`) or calling an
  outside API lives in `src/server/` and starts with `import 'server-only'`.
- **Content is data.** Pages read content only through `src/content/` loaders, which validate with Zod.
  Never hard-code site text in components when it belongs in `content/`.
- **The Studio** is never on the site: its routes end in `.studio.tsx` (pages only with `STUDIO=1`), and everything that
  writes or publishes calls `onlyStudio()` first. Its own words may be in its components.
- **Loose parts** (DESIGN.md): a part is a `Loose` slot in its app and an `Anchor` with the same id in the
  hero. `LooseParts.tsx` moves them; the maths is in `src/lib/loose.ts`. Everything must be in its right
  place without it. Demo words and numbers live in `content/demos.json`.
- **Large headings cover what is above them** (tight lines): a link right above one needs `relative z-1`.
- **Motion is CSS or the one spring loop.** No animation library. Move things with transforms.
- **Every live-data source has a fallback** (static value or hidden section). The site never shows an
  error because an outside API is down.
- Pure logic (the paths of the parts, route trimming, formatting) goes in `src/lib/` or next
  to its feature as plain functions, with Vitest tests beside it (`*.test.ts`).
- Styling: Tailwind utilities plus the CSS variables in `src/styles/tokens.css` (exposed to Tailwind in `src/app/globals.css`). No one-off hex
  colours in components; add a token if one is missing.
- Accessibility: nothing is reachable only through an animation or a demo; every link is HTML and works
  by keyboard; motion respects `prefers-reduced-motion`.
- Commits: Conventional Commits (`feat:`, `fix:`, `docs:`, `chore:`, `refactor:`, `test:`), one logical
  change each. Branches: `feat/<name>`, `fix/<name>`, `docs/<name>`.

## Definition of done

A change is done when:

1. The checks pass (see Commands), and e2e passes if a page changed.
2. It works at phone width (375 px) and desktop, by keyboard, and with reduced motion.
3. Motion changes still work without JavaScript and with reduced motion, and scrolling stays at 60 fps on
   a mid-range laptop.
4. Live-data changes have a working fallback and never expose a secret or private data (§ Security and privacy).
5. Docs are updated per § Docs upkeep.

## Security and privacy

- Secrets only in `.env.local` (dev) and the server's env file (prod). Never committed, never logged,
  never sent to the browser. `.env.example` lists every variable with a comment.
- Strava: only activities visible to Everyone; route lines trimmed ~500 m at both ends; no live location.
- GitHub: public activity only.
- No tracking scripts or third-party cookies.

## Rules that need the owner's OK

Ask before you:

- add a dependency that is not in the stack above, or add a new outside service or API;
- change hosting, the deploy setup, or anything on the servers;
- change the PRD's scope (add or drop a page or live source);
- show any personal data that is not already in the PRD;
- push, open a PR, or merge.

## Docs upkeep

| When | Update |
|---|---|
| A phase starts or ends | The Phases table and Status above; the phase entry in `docs/build-log.md` (dates, time taken, what shipped, lessons) |
| A real decision is made (stack, structure, service, trade-off) | A new ADR in `docs/adr/` (copy `0000-template.md`), and the Stack line above if it changed |
| Scope changes | `docs/prd.md` |
| An idea comes up that is not for now | `docs/ideas.md` (one line + why) |
| The look, spacing, a component or a motion changes | `DESIGN.md`, and `docs/how-it-works.md` if it is described there |
| The folder layout changes | Repo layout above and `docs/architecture.md` §3 |
| A phase needs a detailed plan | `docs/specs/phase-<n>-<name>.md` (the build-feature workflow writes it) |

## Docs map

- How everything works, in plain words (a tour of every component and animation): `docs/how-it-works.md`
- PRD: `docs/prd.md`
- Design brief (product truth for design tools): `PRODUCT.md`
- **Design system** (colour, type, spacing, components, motion, how to add to it): `DESIGN.md`. Read it before
  changing anything you can see; update it in the same change
- The design system before it (Signal, reference copy): `docs/design/signal/`
- Architecture: `docs/architecture.md`
- Decisions (ADRs): `docs/adr/`
- Phase specs and build plans: `docs/specs/`
- Build log and lessons: `docs/build-log.md`
- Parked ideas: `docs/ideas.md`
- Launch checklist (owner tasks: merge, deploy, what to check): `docs/launch-checklist.md`
- Live music setup (YouTube Music → ListenBrainz): `docs/music-setup.md`
- The Studio (rides and trips by form, publish): `docs/studio.md`
- Where content lives (projects, rides, albums, now): `docs/content-guide.md`
- Deploy guides: `deploy/deploy.md` (staging), `deploy/production.md` (Oracle VM)
- Reusable agent kit (for other projects): `docs/templates/claude-kit/`

## How work gets done

- **Big work** (a phase, or anything across several layers): the `/build-feature` skill. Opus plans
  and reviews, Sonnet `implementer` agents build, an Opus `reviewer` checks. It stops twice for the
  owner's OK: after the plan and before pushing.
- **Small work** (a fix, a content change, a tweak): directly in one session, no agents.
- **UI and visual design:** the global `designer` skill (frontend-design + impeccable). It reads
  `PRODUCT.md`; no glass, no eyebrow labels, no 3D; colour comes from the work (DESIGN.md).
- **Preview:** `.claude/launch.json` has `web` (the dev server, port 3000) and `prototype` (the first
  prototype).
