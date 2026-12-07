# 0007. Route maps drawn as SVG; no map tiles

- Status: accepted
- Date: 2026-12-07

## Context
Moves shows routes from Strava. A real map (Mapbox, Google, OSM tiles) needs keys or attribution and is
heavy, and it would reveal exactly where I run.

## Decision
Decode Strava's summary polylines (a small decoder in `src/lib/live/route.ts`; no package), trim ~500 m from both ends, and draw them as
SVG lines on the dark background: shape only, no streets. The same lines become the pins on the room's
wall map.

## Alternatives considered
- **Map tiles**: more context, but keys, weight, and less privacy.
- **Static Strava map images**: not available for this use without tiles anyway.

## Consequences
- Light, on-brand, private. Routes are recognisable as shapes, not as addresses.
