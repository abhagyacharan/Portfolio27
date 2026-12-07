# SectionHeader

Opens every section on the 12-column grid: a mono number, a display-xl title and a short muted aside.

- `.sg-head > .sg-head-num.sg-mono + h2.sg-head-title + p.sg-head-aside`, with the number in columns 1–2, the title in 3–9 and the aside in 10–12. On phones they stack.
- Number format: `(NN) Name`, optionally with ` · count`.
- One word of the title may use `.sg-lt` (weight 200, width 75). Pick the word that carries the feeling, not the noun people scan for.
- The aside is one or two sentences telling the reader what they can do here ("Pick a tool to trace it").
- Add `.sg-rv` to fade it up as it scrolls in. Pair it with `.sg-sec` for section padding, and add `.sg-rule` above a header when two paper sections meet.
