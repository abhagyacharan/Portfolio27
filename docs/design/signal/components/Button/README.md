# Button

Pill buttons in three weights, plus a round icon button and a large copy-to-clipboard bar.

- `.sg-btn.sg-btn--solid`: the one main action in a view. Ink, turns signal on hover.
- `.sg-btn.sg-btn--ghost`: secondary actions. Outlined; fills with ink on hover.
- `.sg-btn.sg-btn--signal`: an action inside an ink block, or the action an answer offers. At most one per view.
- `.sg-btn--sm`: 40px tall, for toolbars. Don't use on touch-only screens.
- `.sg-ar`: an arrow span inside a button. It rotates to point out on hover.
- `.sg-icon-btn`: 44px circle. Add `--close` (spins 90°) or `--arrow` (fills signal, points up-right). Always give it an `aria-label`.
- `.sg-copy`: the address in large type plus an `<em>` state chip. Your script swaps the chip's text from "Copy" to "Copied ✓" for about 1.8s, and the `<em>` should be `aria-live="polite"`.

Use `<a>` for navigation and `<button type="button">` for actions; both take the same classes.
