# Bento

A 4-column grid of rounded tiles for small live widgets and stats, such as a clock, the latest run, what's playing or what you're working on now. One column on phones.

- `.sg-bento > .sg-tile`. Sizes: default 1×1, `.sg-tile--wide` 2×1, `.sg-tile--big` 2×2. Rows are 236px; override `grid-auto-rows` for denser grids.
- Fills: `data-theme="dark"` (ink), `.sg-tile--signal` (one per grid), `.sg-tile--alt` (quiet), `.sg-tile--outline` (ink border) and `.sg-tile--dashed` (empty or coming-soon states).
- Every tile reads top to bottom as a mono kicker, then the content, then an optional mono footer.
- Parts: `.sg-stat` (big number plus `<small>` unit), `svg.sg-route` (a path with `pathLength="100"` that redraws in a loop), `.sg-eq` (5 bouncing bars in `currentColor`) and `.sg-bar > div` (a progress line, width set inline).
- Tiles lift and tilt half a degree on hover. Don't nest tiles inside tiles.
