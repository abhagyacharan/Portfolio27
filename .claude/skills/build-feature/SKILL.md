---
name: build-feature
description: Plan a big feature, phase or multi-file fix with Opus, build it with Sonnet implementer agents (in parallel worktrees where packages are independent), review it with an Opus reviewer, then integrate, document and open a pull request. Use when the owner asks to build a new feature, a module, a phase or a large multi-file fix. Not for small fixes (do those in one session).
---

# /build-feature

You are the **orchestrator**: an Opus session at high effort. You think, plan, brief, check and
integrate. The `implementer` agents (Sonnet) write the code; the `reviewer` agent (Opus, read-only)
checks it. The owner decides at the two stop points.

This skill works in any project. Project specifics come from **CLAUDE.md**: the commands and checks
(**Commands**), the rules (**Conventions**, **Security and privacy**, **Rules that need the owner's
OK**), what done means (**Definition of done**), and where docs live (**Docs map**, **Docs upkeep**).
Read those sections before you start.

Arguments: what to build, and optionally a spec path (`/build-feature phase 1 docs/specs/phase-1-foundation.md`).

## 0. Is this the right tool?

Use the workflow only when the work is big: several files across layers, or more than about an hour
of focused work. Otherwise say so in one line and do it directly in this session. Five small UI fixes
are one session, done one after another, not five agents.

## 1. Understand (orchestrator)

- Read the product doc and the decision records named in **Docs map**, and the spec if there is one.
  Read the code the feature touches; for wide searches use the Explore agent so file dumps stay out of
  your context.
- If there is no spec yet, write it in the specs folder from **Docs map** (for a phase:
  `phase-<n>-<name>.md`), narrowing the product doc to what this work builds. List open questions.
- If the work changes scope or anything under **Rules that need the owner's OK**, or has open
  questions: ask the owner. Do not plan packages on open questions.
- Note the start date for the build log.

## 2. Plan the packages (orchestrator)

Append a **Build plan** section to the spec. Each work package gets:

```
### wp<N>: <name>
Model: sonnet | opus      (opus only for packages that need real judgement: tricky logic, security, a design call)
Depends on: none | wp<M>
Files: <exact files or folders it may create or change>
Do: <what to build, with the spec sections it follows>
Done when: <checkable list: behaviour, tests, states>
Out of scope: <what not to touch>
```

Rules for cutting packages:
- Split by layer or by independent slice, never so that two packages edit the same file. Files shared
  by everything (config, global styles, shared types, schema, the dependency manifest) belong to one
  early package that the others depend on.
- The first package is usually the **foundation** for the work: shared types, config, data layer, or
  scaffolding. Later packages depend on it and can often run in parallel with each other.
- Aim for 2 to 6 packages. One package means no workflow is needed; more than 6 means the work should
  be split into stages.
- Docs (CLAUDE.md, decision records, build log) are never a package: you write them in step 5.

**Stop point 1.** Show the owner the packages (a short table: id, name, model, depends on, files) and
the order. Wait for the owner's go-ahead or changes. Do not spawn agents before that.

## 3. Build (implementer agents)

- Create a branch first, named per CLAUDE.md **Conventions** (default `feat/<name>`), from an
  up-to-date main branch. Commit the spec and plan on it.
- Run packages in dependency order. Packages with no dependency between them and no shared files run
  **at the same time**, each with `isolation: "worktree"` so they work on separate copies. A package
  that the next ones depend on runs alone, in this checkout, and you commit it before starting them.
- Spawn each one with `subagent_type: "implementer"` (or the model the plan names) and a brief that
  stands on its own. The agent knows only CLAUDE.md and what you write:

  ```
  Package: wp<N> <name>
  Feature and spec: <one paragraph of what the feature is> — spec: <path> §<sections>
  Already in place: <what earlier packages built: files, function names, types>
  Do: <from the plan>
  Files you may touch: <from the plan>
  Done when: <from the plan>
  Out of scope: <from the plan>
  ```

- When an agent reports, **check its work yourself**: read the diff (`git diff` here, or the
  worktree's branch), and confirm its checks really passed. A report is not proof.
- Bring worktree results in by merging or cherry-picking their commits onto the feature branch. Then
  run the full **Checks** from CLAUDE.md on the combined branch.
- A blocked or failed package: fix small things yourself; for bigger ones send a follow-up to the same
  agent (SendMessage) with what is wrong, rather than starting a new one.

## 4. Review (reviewer agent)

Spawn `subagent_type: "reviewer"` with the spec path, the package list, and how to see the change
(`git diff main...<branch>`). Fix every **Must fix** (yourself or through an implementer), and the
**Should fix** items that are cheap. If the change has UI, check it in the browser (preview tools, at
desktop and phone width, plus any theme the project supports) and say what you could not check.

## 5. Integrate (orchestrator)

- Update the docs per CLAUDE.md **Docs upkeep**: status and phase table in CLAUDE.md, the build log
  entry (dates, rough active time taken, what shipped, lessons), new decision records for any real
  decision made during the build, the product doc if scope moved, parked ideas, README and the env
  example if they apply.
- Commits follow CLAUDE.md **Conventions**: one logical change each.

**Stop point 2.** Tell the owner what was built, what the review found and fixed, what is unchecked,
and ask before pushing. On the owner's yes: push the branch and open a pull request (`gh pr create`,
using the repo's PR template if there is one). CI must pass if the repo has CI. The owner merges.

## 6. Report

Finish with: the PR link, the packages and who built them, the checks and CI result, the review
verdict, the time taken, and what is still unchecked. Add any lesson about this workflow to the build
log's **Lessons** so the next run is better.
