# Readout

An ink panel that explains whatever is selected or hovered nearby: a big name, one sentence and a short list of linked results.

- `aside.sg-readout[data-theme=dark][aria-live=polite]` containing a `.sg-mono` kicker, `p.sg-readout-big`, a `p`, and `ul > li > .sg-readout-link` (title plus an `<i>` with year or count).
- Kickers: "Readout" when idle, "Previewing" on hover or focus, "Selected · …" when a choice is applied.
- Pin it beside its controls with `position: sticky; top: 96px` on desktop. It stacks below them on phones.
- Pair it with Chip toggles. The idle state summarises everything, such as "9 tools", so it's never empty.
