# StatusPill

An outlined pill with a pulsing signal dot that says something is live right now: availability, a sync, a stream.

`<span class="sg-status"><span class="sg-pulse" aria-hidden="true"></span>Open to work<time>17:31 IST</time></span>`

- Keep the label to two or three words. The optional `<time>` shows a local clock, which your script updates; it hides on phones.
- `.sg-pulse` can stand alone beside any label that's live, such as a chat header.
- Use only for states that are true now. If it's stale, remove it.
