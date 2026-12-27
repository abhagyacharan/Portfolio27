# 0011. shadcn/ui for interactive primitives, restyled to the site tokens

- Status: superseded by 0024
- Date: 2026-12-07

## Context
Phase 1 hand-built every UI piece, including the phone menu (focus handling, Escape, focus return)
and the button styles. Phase 2 adds room panels, a bottom sheet on phones and the terminal overlay,
which need the same dialog behaviour done right. The owner asked to reuse good existing components
(shadcn or similar) instead of writing each one from scratch.

## Decision
Use shadcn/ui: its components are copied into `src/components/ui/` (Button, Badge, Sheet, Separator
so far) on top of Radix primitives (`radix-ui`), with `class-variance-authority` for variants and
`lucide-react` for icons. shadcn's colour names (`background`, `primary`, `border`, `ring`, …) are
mapped onto the site tokens in `globals.css`, and the variants are restyled to the site (pill
buttons, ink-on-dark solid, teal tags). `cn()` is now `clsx` + `tailwind-merge`.

## Alternatives considered
- **Keep hand-building**: fine for buttons, but dialogs, sheets and focus traps are easy to get
  subtly wrong; Radix already handles them.
- **A packaged component library (MUI, Chakra, Mantine)**: brings its own look and runtime theme;
  fighting it to match the prototype costs more than it saves.
- **Radix alone, no shadcn**: works, but shadcn gives ready Tailwind markup to start from, and the
  code stays in the repo to edit.

## Consequences
- The phone menu now gets focus trapping, scroll lock and focus return from Radix Dialog; room panels
  (phase 2) can reuse Sheet.
- New dependencies: `radix-ui`, `class-variance-authority`, `clsx`, `tailwind-merge`, `lucide-react`,
  `tw-animate-css`. Unicode arrows were replaced with lucide icons.
- `components.json` sets `utils` to `@/lib/cn`. The shadcn CLI reads that alias as a package name
  and once installed an unrelated `cn` package: check `package.json` after every `shadcn add`.
- `muted` is the site's muted *text* colour, not shadcn's muted surface: a component that uses
  `bg-muted` (Skeleton, Tabs, …) must be changed to `bg-surface-2` when it is added.
- `cn()` extends tailwind-merge with the custom `pill` radius and `card|panel|menu|dot` shadows; add
  any new custom radius or shadow token there too.
- Components added with the CLI arrive in shadcn's default style; restyle them to the tokens before
  use, and run Prettier (they use double quotes).
