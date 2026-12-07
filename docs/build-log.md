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
- Finished:
- Time taken:
- Shipped (so far):
  - wp1 scaffold and design foundation (Sonnet): Next.js 16, Tailwind 4 tokens, fonts, shared UI
  - wp2 content layer (Sonnet, worktree): content files, Zod loaders, `<Mdx>` renderer, 11 tests
  - wp4 Docker and deploy docs (Sonnet, worktree): multi-stage `node:26-slim` image, compose file,
    staging guide, README
  - wp3 pages and wp5 e2e: waiting for the Claude Design pass on the subpages
- Lessons:
  - Windows + worktrees: set `core.longpaths true`, and remove worktree folders with
    `rd /s /q "\\?\<path>"`; pnpm's `node_modules` paths are too long for normal deletes.
  - Force LF in `.gitattributes`, or worktrees check files out as CRLF and Prettier fails there.
  - Node 25+ doesn't bundle corepack: install pnpm in the Dockerfile with `npm i -g pnpm@<version>`.
  - TypeScript 7 breaks typescript-eslint (used by eslint-config-next): stay on 6.x for now.
  - Next 16 writes an `AGENTS.md` on every dev/build run: gitignored, its rule copied into CLAUDE.md.
  - ESLint must ignore `.claude/**`, or a lint run in the main checkout walks into agent worktrees.
