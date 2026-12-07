# 0003. Content in MDX and JSON files, validated with Zod; no CMS

- Status: accepted
- Date: 2026-12-07

## Context
Most future changes will be content: a project, a now line, an album. I'm the only editor.

## Decision
Content lives in `content/`: MDX (with frontmatter, read with gray-matter and rendered with
`next-mdx-remote`) for write-ups, JSON for lists. Loaders in `src/content/` validate everything with
Zod, so a bad field fails the build with a clear error.

## Alternatives considered
- **A headless CMS**: another account and service for one editor; overkill.
- **Content in Postgres**: needs an admin UI or SQL edits; loses git history of content.
- **Hard-coded in components**: content edits would mean touching code.

## Consequences
- Content has full git history and goes through the same deploy as code.
- Editing needs a text editor and a push, which suits me.
