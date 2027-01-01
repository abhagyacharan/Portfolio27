# 0027. GitHub builds the image, the server pulls it

- Status: accepted
- Date: 2026-12-31

## Context
A deploy meant signing in to the VM and running a script that built the image there. The owner wants what Trackr has: merge,
and it is live. The Studio's Publish button (ADR 0026) needs it too.

## Decision
The same setup as Trackr. A push to `main` runs the checks (`ci.yml`); if they pass, `image.yml` builds the arm64 image on
GitHub, starts it once to see that its pages answer, and pushes it to GHCR as `:main` and `:<commit>`. On the VM a systemd
timer runs `docker compose pull` and `up -d` every two minutes.

## Alternatives considered
- **GitHub signs in to the VM and deploys**: the key to the server would live at GitHub, and the VM needs an open port.
- **The timer pulls the code and builds on the VM**: slow there, and it takes memory from the other apps.

## Consequences
- Nothing reaches into the VM, and GitHub holds no key to it.
- The image is public, like the code. It holds no secrets: those are in the VM's `.env`.
- `/api/health` says which commit is running.
- To go back, set `PORTFOLIO_TAG` to a commit in the VM's `.env`.
- Files in `deploy/` do not travel in the image: after changing one, run `./deploy/deploy.sh` on the VM.
- The Playwright tests are not part of it: they measure motion and layout and have not been tried on GitHub's machines.
  Run them before merging a change to a page.
