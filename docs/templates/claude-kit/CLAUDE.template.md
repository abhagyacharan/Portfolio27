# CLAUDE.md: <Project name>

The working agreement for this repo: what it is, where things are, how to build, and when to ask.
Keep it short; details live in `docs/`.

<!-- The agent kit relies on these section headings: Commands (with a Checks line), Conventions,
     Definition of done, Security and privacy, Rules that need the owner's OK, Docs map, Docs upkeep.
     Keep the headings; replace everything in <angle brackets>. Delete these comments when done. -->

## What this is

<Two or three sentences: what it is, who it's for, the one thing that matters most.>

- Product (what and why): <docs/prd.md>
- Architecture (how): <docs/architecture.md>

## Status

- **Current phase:** <n, name>
- **Live at:** <url or "not deployed">
- **Last updated:** <YYYY-MM-DD>

## Phases

Details, notes and lessons in <docs/build-log.md>. "Time taken" is rough active working time.

| # | Phase | Goal | Status | Started | Finished | Time taken |
|---|---|---|---|---|---|---|
| 0 | <Planning> | <…> | <in progress> | <date> | | |
| 1 | <…> | <…> | not started | | | |

## Stack

<One line per layer, or one dense line. Link to decision records for the why.>

## Repo layout

```
<folder/>     <what lives here, in a few words>
```

## Commands

```
<install>
<dev>
<build>
<typecheck>
<lint>
<format check>
<test>
<e2e test, if any>
```

**Checks** (every change must pass before it is called done): `<command && command && …>`.
<Extra checks for certain kinds of change, for example "run e2e for UI changes".>

**Parallel agents:** <how to isolate parallel test runs, for example "use database <name>_<package id>_test",
or "no shared state; nothing extra needed".>

## Conventions

- <Language and type rules>
- <Where each kind of code goes>
- <Patterns to copy (data access, error handling, validation)>
- <Styling and UI rules>
- <Framework traps, for example "read the installed version's docs before using an API">
- Commits: <style>. Branches: <naming>.

## Definition of done

1. The checks pass.
2. <UI: phone width, keyboard, reduced motion, themes>
3. <Error, empty and loading states handled>
4. <Tests for non-trivial logic>
5. Docs updated per § Docs upkeep.

## Security and privacy

- <Where secrets live; what must never reach the client or logs>
- <Access rules: who can see or change what; required ownership checks>
- <Personal or sensitive data rules>

## Rules that need the owner's OK

Ask before you:

- add a dependency or outside service;
- change scope, data model, auth, hosting or deploy;
- push, open a PR, or merge;
- <anything else specific to this project>.

## Docs upkeep

| When | Update |
|---|---|
| A phase starts or ends | Phases table + Status; build log entry (dates, time taken, shipped, lessons) |
| A real decision is made | New decision record (<docs/adr/>) |
| Scope changes | Product doc |
| An idea is not for now | <docs/ideas.md> |
| The folder layout changes | Repo layout above (+ architecture doc) |

## Docs map

- Product doc: <docs/prd.md>
- Architecture: <docs/architecture.md>
- Decision records: <docs/adr/>
- Phase specs and build plans: <docs/specs/>
- Build log and lessons: <docs/build-log.md>
- Parked ideas: <docs/ideas.md>

## How work gets done

- **Big work:** `/build-feature` (Opus plans and reviews, Sonnet implementers build; two stop points
  for the owner).
- **Small work:** directly in one session.
