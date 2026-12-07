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
- Shipped:
- Lessons:
