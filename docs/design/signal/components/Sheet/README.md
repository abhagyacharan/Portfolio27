# Sheet

A near-full-screen panel that rises from the bottom over a blurred scrim, so a case study opens without the visitor losing their place on the page.

- `button.sg-sheet-bg` plus `div.sg-sheet[role=dialog][aria-modal=true]` holding a sticky `.sg-sheet-bar` (mono position "01 / 03" and a close `.sg-icon-btn--close`) and `.sg-sheet-in`.
- Content parts: `.sg-cs-title` (up to 180px, rises in), `.sg-cs-lede`, `.sg-cs-actions`, `dl.sg-cs-meta` (four columns, two on phones), a cover, and `.sg-cs-body` (mono `h3` labels in columns 1–3, 22px paragraphs in columns 4–11).
- End with `.sg-next` (a big next-item link with a `.sg-row-ar` arrow) so readers can step through without closing.
- Close on Esc, scrim click or the close button, and focus the close button on open. Place the sheet as a direct child of `.sg`, never inside a transformed or animated ancestor, or `position: fixed` breaks.
- `.is-inline` is for static documentation.
