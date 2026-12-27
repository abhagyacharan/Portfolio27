# 0006. React Three Fiber for the room; props from primitives first

- Status: superseded by 0024
- Date: 2026-12-07

## Context
The prototype room is plain Three.js built from boxes and cylinders in one file. The real room has more
objects (gaming desk, bike, helmet on the wall, shoes, map), live data and shared state with the HTML
overlay.

## Decision
Port the room to React Three Fiber + drei, one component per object in `src/room/objects/`. Build
props from primitives in code, as in the prototype, which keeps the style consistent and the bundle
small. Use a Blender-made `.glb` (loaded with drei's `useGLTF`) only where primitives can't do it
justice, such as the bike or the helmet. Each `.glb` needs an ADR note and a size budget (under 300 KB).

## Alternatives considered
- **Keep plain Three.js**: workable, but object components, props and state wiring get messy fast.
- **Everything as Blender models**: nicer detail, but needs modelling time and bigger downloads, and
  edits mean going back to Blender.
- **Spline**: quick to design, but a heavy runtime and less control.

## Consequences
- The room code reads like the rest of the app (components, props).
- A low-poly look with flat shading is a style choice, not a limitation; keep new props in that style.
