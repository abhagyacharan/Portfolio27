# Claude agent kit: plug into any project

A reusable setup for building big features with Claude Code: an Opus **orchestrator** plans and
reviews, Sonnet **implementer** agents build, and an Opus **reviewer** checks. You don't rewrite the
agents for each project. They're generic, and everything project-specific lives in that project's
`CLAUDE.md`.

## How it works

```
.claude/agents/implementer.md      ┐
.claude/agents/reviewer.md         ├─ generic: same files in every project
.claude/skills/build-feature/      ┘
            │  "follow CLAUDE.md → Commands / Conventions / Definition of done / …"
            ▼
CLAUDE.md                          ← the only project-specific part (fill in the template)
```

The agents and the skill refer to CLAUDE.md **by section heading**. As long as a project's CLAUDE.md
has the sections below, the kit works with no edits.

| Section in CLAUDE.md | What the kit uses it for |
|---|---|
| **Commands** (with a **Checks** line) | What the implementer must run, and what the orchestrator runs on the combined branch |
| **Conventions** | Code patterns, file placement, branch and commit naming |
| **Definition of done** | The implementer's finish line; the reviewer's checklist |
| **Security and privacy** | The reviewer's first check |
| **Rules that need the owner's OK** | When agents must stop and ask |
| **Docs map** | Where the product doc, specs, decision records and build log live |
| **Docs upkeep** | What the orchestrator updates at the end |

## The source files

The kit's agent and skill files are the ones in this repo's `.claude/` folder. That's the single
source of truth, so there are no second copies here to drift out of date:

- `.claude/agents/implementer.md`
- `.claude/agents/reviewer.md`
- `.claude/skills/build-feature/SKILL.md`

Plus, in this folder:

- `CLAUDE.template.md`: the project CLAUDE.md with every section the kit needs
- `../../adr/0000-template.md`: decision record template (optional but recommended)

## Setting up a new project

### Option A: per project (each repo carries its own copy)

1. Copy `.claude/agents/` and `.claude/skills/build-feature/` into the new repo's `.claude/`.
2. Copy `CLAUDE.template.md` to the repo root as `CLAUDE.md` and fill it in. Keep the section
   headings; replace everything in `<angle brackets>`.
3. Create the docs the Docs map points to (at least the product doc and a build log; the rest can
   start empty).
4. Start a session and run `/build-feature <what to build>`.

Use this when a project needs to tweak the agents, or when the repo is shared with others.

### Option B: install once for all your projects

1. Copy the two agent files to `~/.claude/agents/` and the skill folder to
   `~/.claude/skills/build-feature/`.
2. In each project, only add a `CLAUDE.md` from the template.

Agents and skills in a project's own `.claude/` override the global ones with the same name, so a
project that needs a special version can still have one (for example, an app with a database adds its
test-database rule in its CLAUDE.md **Commands** section, or keeps its own agent copy).

## Tips

- Keep CLAUDE.md short; point to docs for detail. The agents read all of it on every run.
- Put project-specific traps in CLAUDE.md, not in the agents: "parallel test runs need their own
  database", "Next.js 16: read `node_modules/next/dist/docs/` first", "money is integer paise".
- The workflow is for big work. Small fixes go straight into a normal session.
- After each run, the orchestrator adds lessons to the build log. Skim them before the next phase.
