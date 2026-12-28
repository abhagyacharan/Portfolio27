# 0025. The commit calendar comes from the public GitHub profile

- Status: accepted
- Date: 2026-12-28

## Context
The owner wants his commit history on Work. The public events we already read (ADR 0005) go back 90 days at most,
so a year of days has to come from somewhere else. The site only shows public activity.

## Decision
The server reads `github.com/users/<GITHUB_USER>/contributions`, the page GitHub itself loads into a public profile,
at most once an hour, and keeps the days, their levels and counts (`src/lib/live/contributions.ts`). No token is sent.

## Alternatives considered
- **GraphQL `contributionsCollection`**: documented, but needs a token to show public data, and with the owner's own
  token it can count private work.
- **A third-party service or image**: another party to depend on, and not drawn in our own style.

## Consequences
- It can never show more than any visitor sees on the profile. If the owner turns on private contributions there, their
  counts are included here too.
- The page is not a documented API and may change. The parser accepts nothing but a full year of days: with anything
  else the last good calendar stays, or the calendar is left out. If it disappears, look there first.
- GitHub counts contributions, not only commits (issues and pull requests too), so the number is called that.
- The list of latest commits that stood under it is gone (2026-12-28). It came from the public events, which GitHub
  delays and sometimes drops: on that day they had no push to this repo since 18 December, so the site called old commits
  the latest. `GITHUB_TOKEN` was only for that list and is no longer read.
