# WorkList

Projects as a list of large rows rather than a card grid. Hovering a row slides its title, turns it signal and rotates its arrow, while every other row dims to 32%.

- `ul.sg-work > li.sg-row > (a|button).sg-row-btn` containing, in order: `.sg-row-n` (01), a span holding `.sg-row-t` and `.sg-row-line`, `.sg-row-y` (year and kind), `.sg-row-s` (stack) and `.sg-row-ar`. On phones only the title, line and arrow stay.
- It works on paper or inside `data-theme="dark"`. Dark gives it the most presence.
- `.is-dim` on an `li` fades a row that a filter excludes. Keep it in place, so the list doesn't jump.
- `.sg-row--next` makes an outlined, non-interactive placeholder row for upcoming work. Use a `div`, not a link.
- Optional: a cursor-following preview, an absolutely positioned 4:3 card your script moves to the pointer, with `radius-md` and `shadow-float`. Hide it on phones and show the artwork inline in the row instead.
