# Build log

One entry per phase: dates, rough active time, what shipped, what was learned. The summary table
lives in [CLAUDE.md](../CLAUDE.md#phases); this file has the detail. Newest phase at the bottom.

How to fill it in:
- **Time taken** is active working time (sessions spent on it), roughly, in hours. Note calendar span
  separately if it was spread out.
- **Lessons** are things that would make the next phase faster or safer: about the code, the tools,
  or the agent workflow. The build-feature skill appends here.

---

## Phase 0: Planning

- Started: 2026-12-07
- Finished: 2026-12-07
- Time taken: ~3 h (one session)
- Shipped:
  - `prototype/index.html`: one-file Three.js room with text column, hotspots, glass panels,
    click-to-focus camera, phone bottom sheet
  - PRD, architecture, ADRs 0001–0010, CLAUDE.md, build log, ideas
  - Agents (`implementer`, `reviewer`) and the `build-feature` skill made project-agnostic; reusable
    kit in `docs/templates/claude-kit/`
- Decisions: see ADRs 0001–0010 (Next.js, self-host on Oracle ARM, content in files, SQLite, refresh
  on request, R3F, SVG routes, curated music, keep prototype, Cloudflare Tunnel)
- Lessons:
  - Prototyping the room in one static file first was quick and settled the direction before any
    stack decisions.

---

## Phase 1: Foundation

- Started: 2026-12-07
- Finished: 2026-12-07 (code); staging deploy is run by the owner (spec D3)
- Time taken: ~5 h (one long session, including the Claude Design pass and the UI refinement)
- Shipped:
  - wp1 scaffold and design foundation (Sonnet): Next.js 16, Tailwind 4 tokens, fonts, shared UI
  - wp2 content layer (Sonnet, worktree): content files, Zod loaders, `<Mdx>` renderer
  - wp4 Docker and deploy docs (Sonnet, worktree): multi-stage `node:26-slim` image, compose file,
    staging guide, README
  - Claude Design pass on the subpages (owner), exported to `docs/design/claude-design/`
  - wp3 pages and site chrome (Opus, main checkout): Projects, project detail, Moves, Music, Now,
    About, room still, 404, health route, sitemap, robots; page copy in `content/pages.json`
  - UI refinement (orchestrator, impeccable + frontend-design): PRODUCT.md; shadcn/ui Button, Badge,
    Sheet, Separator restyled to the tokens (ADR 0011); phone menu on Radix Dialog; eyebrow kickers
    removed; glass only for overlays; lucide icons; themed browser surfaces; one title entrance
  - wp5 (orchestrator): Playwright e2e on desktop and Pixel 7; real room preview from the prototype
  - Checks: 26 unit tests, 13 e2e tests, build, typecheck, lint, format
- Lessons:
  - Windows + worktrees: set `core.longpaths true`, and remove worktree folders with
    `rd /s /q "\\?\<path>"`; pnpm's `node_modules` paths are too long for normal deletes.
  - Force LF in `.gitattributes`, or worktrees check files out as CRLF and Prettier fails there.
  - Node 25+ doesn't bundle corepack: install pnpm in the Dockerfile with `npm i -g pnpm@<version>`.
  - TypeScript 7 breaks typescript-eslint (used by eslint-config-next): stay on 6.x for now.
  - Next 16 writes an `AGENTS.md` on every dev/build run: gitignored, its rule copied into CLAUDE.md.
  - ESLint must ignore `.claude/**`, or a lint run in the main checkout walks into agent worktrees.
  - A design tool pass (Claude Design) before the pages package paid off: the implementer matched an
    agreed layout instead of inventing one, and the refinement only had to tighten it.
  - The shadcn CLI read the custom `utils` alias (`@/lib/cn`) as a package and installed an unrelated
    `cn` package, and skipped the real deps: always check `package.json` after `shadcn add`.
  - Scripts that import Playwright from the scratchpad must `require` it by absolute path; ESM ignores
    `NODE_PATH`.
  - Opus for the design-heavy package (wp3) was worth it: it caught a backdrop-filter stacking bug from
    its own screenshots.
