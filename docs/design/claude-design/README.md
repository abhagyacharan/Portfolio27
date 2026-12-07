# Claude Design: phase 1 subpages

Source files exported from the owner's Claude Design canvas "Portfolio subpages — Phase 1"
(https://claude.ai/artifact/E7Zki2M1MAFfkZV65mcNNM), version 1796639518-4e58, saved 2026-12-07.
They are the design reference for wp3; they are not built or served.

Format: each `*.dc.html` is a Design Component page. Inline `style="…"` holds the real values;
`{{ name }}` holes come from the `renderVals()` script at the bottom (desktop vs `compact` phone values);
`<dc-import name="X">` embeds `X.dc.html` (TopBar, Footer, or the desktop page in compact mode). The
`*Phone.dc.html` files only wrap their desktop page with `compact=true`.

| Page | Desktop | Phone |
|---|---|---|
| Shared chrome | `TopBar.dc.html` (1440×80), `Footer.dc.html` | `MenuPhone.dc.html` (menu open) |
| Projects | `Main.dc.html` | `ProjectsPhone.dc.html` |
| Project detail | `ProjectDetail.dc.html` | `ProjectDetailPhone.dc.html` |
| Moves, empty (phase 1) | `Moves.dc.html` | `MovesPhone.dc.html` |
| Moves, full (phase 4 reference) | `MovesFull.dc.html` | `MovesFullPhone.dc.html` |
| Music | `Music.dc.html` | `MusicPhone.dc.html` |
| Now | `Now.dc.html` | `NowPhone.dc.html` |
| About | `About.dc.html` | `AboutPhone.dc.html` |
| 404 | `NotFound.dc.html` | `NotFoundPhone.dc.html` |

Designer's handoff notes (from the canvas):
- Phone artboards reuse the desktop page in compact mode: each page is one component that reflows.
- Hover (not drawn): cards brighten their border to `rgba(255,255,255,.16)` and lift 2px; nav links go
  muted → text. 200ms ease, no bounce.
- Mono labels use muted `#93a0b0`, not dim `#5d6878`: dim is ~3.5:1 on `#06080c` and fails WCAG AA at
  11px. Keep dim for dividers and non-text marks.
- Long-form prose (project write-up, About story) is 17px / 1.7, so the 680px column stays near 75
  characters a line. UI text stays 15px / 1.6.
- `[Bracketed]` text marks a fact only the owner can fill in.
- Moves full state: sample data, phase 4 only. Music: gradient tiles stand in for album covers.
