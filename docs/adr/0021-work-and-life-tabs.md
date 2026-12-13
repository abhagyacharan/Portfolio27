# 0021. Two tabs: Work and Life

- Status: accepted
- Date: 2026-12-10

## Context
The site had five pages in the nav (About, Projects, Moves, Music, Now). The owner is job hunting
for applied AI roles and worried that a recruiter would have to dig through personal pages to find
the professional ones, or read the mix as casual. Recruiters skim a portfolio in under a minute and
look for who you are, proof of work, your current role and how to reach you.

## Decision
Two tabs. **Work** (`/`) is one scroll: intro, projects, path with the job descriptions, tools,
what I believe, currently. **Life** (`/life`) holds rides and trips, live music and off-the-clock
hobbies. `/now` stays as a page outside the nav, linked from Work's Currently block and the footer.
The old index pages redirect: `/projects` to `/#projects`, `/moves` and `/music` to `/life`,
`/moves/<slug>` to `/life/<slug>`. Project pages keep `/projects/<slug>`. The room card left the
home page; the room opens from the header button, which carries the card's gradient.

## Alternatives considered
- **One single page for everything**: the personal side would push the work down or crowd it;
  two tabs keep work first without hiding the person.
- **Keep five pages**: too many places for a skimming reader, and the professional story was split
  across About and Projects.
- **Now as a third tab**: its recruiter-relevant part (building, looking for) fits on Work; the full
  page stays one click away.

## Consequences
The Work page is the site's front door, so its copy carries most of the weight; the copy comes from
an interview with the owner (`docs/specs/phase-8-copy.md`). Life reuses the project-row pattern for
rides so both tabs read as one system. The room zooms from and into the header button only, so the
home prompt code paths are gone. Old links keep working through permanent redirects.
