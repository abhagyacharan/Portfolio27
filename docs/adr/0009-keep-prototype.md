# 0009. Keep the prototype as a frozen reference

- Status: accepted
- Date: 2026-12-07

## Context
`prototype/index.html` captures the agreed look: dark room, gradient lighting, glass panels,
click-to-focus camera.

## Decision
Keep it in `prototype/`, unchanged and not deployed. Use it as the visual reference while porting
(phase 2). Its preview config stays in `.claude/launch.json`.

## Alternatives considered
- **Delete it after porting**: loses the easy side-by-side comparison.

## Consequences
- Don't fix bugs in the prototype; fix them in the app.
