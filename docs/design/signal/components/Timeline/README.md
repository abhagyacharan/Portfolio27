# Timeline

An ordered list of moments on an ink rail that draws itself as it scrolls into view. Horizontal on desktop, vertical on phones.

- `ol.sg-path > li.sg-stop > time + b + p`. Columns fit automatically (minimum 150px each), so 4–6 stops work best.
- `.is-key` fills a stop's node with signal. Use it for milestones (a role, a launch, "Now"), not for every stop.
- The rail grows with a CSS view timeline. Without support it's simply drawn.
- Keep each note to one line. Unknown dates take a `[Years]` placeholder.
