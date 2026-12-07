# AskConsole

A two-pane chat block, with the transcript and input on the left and suggested prompts on the right. It lets visitors ask a site questions instead of scrolling for answers.

- Wrap it in `data-theme="dark"` so it sits as an ink slab on paper: `.sg-ask[data-theme=dark] > .sg-ask-chat + .sg-ask-side`.
- Messages: `.sg-msg.sg-msg--me` (paper bubble, right) and `.sg-msg.sg-msg--ai` (alt bubble, left). While an answer streams in, end it with `<span class="sg-caret">`. An answer may end with one `.sg-btn--signal` that offers the next step ("Open the Mockr case study").
- The log is `role="log" aria-live="polite"`. Set `aria-busy="true"` while text streams so screen readers announce it once.
- Your script owns the behaviour: match the question to an answer (a keyword table or a real model), stream about 3 characters every 22ms, and scroll the log to the bottom.
- Be honest in `.sg-ask-note` about what powers the answers.
- The side panel stacks under the chat on phones.
