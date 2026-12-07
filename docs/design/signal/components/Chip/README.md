# Chip

Three small pill shapes: a toggle chip for filters, a full-width prompt chip for suggested questions, and a static tag for metadata.

- `.sg-chip`: a toggle. Set `aria-pressed="true"` (or `.is-on`) when selected and it fills with ink. `.is-peek` gives a signal outline while a sibling is hovered or focused, to preview a relationship. An `<i>` inside holds a mono count such as `×2`.
- `.sg-prompt`: full-width, left-aligned, for suggested questions. An `<i>` holds the index (`01`). It slides 6px right on hover. Use it inside the AskConsole side panel, or anywhere a list of next steps belongs.
- `.sg-tags` / `.sg-tag`: a `<ul>` of mono uppercase tags for stacks and categories. These aren't interactive. `.sg-tag--signal` marks a single state such as "New" or "Live".

Selecting a chip should change something visible elsewhere, such as a filtered list or a readout. Don't use toggles as decoration.
