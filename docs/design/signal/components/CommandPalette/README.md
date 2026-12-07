# CommandPalette

A search-first jump menu for sections, items and actions in one filtered list. On phones it doubles as the main menu.

- `button.sg-pal-bg` (the scrim; clicking it closes) plus `div.sg-pal[role=dialog][aria-modal=true]` holding `.sg-pal-in` (a search icon and an `input`), `ul.sg-pal-list > li > .sg-pal-item` (label plus an `<i>` hint) and `.sg-pal-foot`.
- `.is-active` marks the keyboard-highlighted item. Your script filters on input, moves the highlight with ↑/↓ on the input's own `keydown` (not a global listener), opens on Enter and closes on Esc.
- Focus the input on open and return focus to the trigger on close. For in-page links, close first and then scroll.
- `.is-inline` drops the fixed positioning, for static documentation like this card.
- Open it from a visible "Jump to" or "Menu" button; a keyboard shortcut is a bonus, not the only way in.
