# 0002. Self-host with Docker on Oracle ARM; home server as staging

- Status: accepted
- Date: 2026-12-07

## Context
I already run an Oracle Cloud VM (Ampere ARM, 2 OCPU, 12 GB) for another app, and a home server. I'd
rather use what I have than add a hosting platform.

## Decision
Ship the app as a Docker image from Next.js's `standalone` output, built for `linux/arm64` (and
`amd64` for the home server if needed). Production runs on the Oracle VM; the home server runs the
same image as staging. Both are reached through Cloudflare Tunnels (ADR 0010).

## Alternatives considered
- **Vercel**: easiest for Next.js, but adds a platform I don't need. Its serverless functions have no
  lasting disk, which is why the first draft needed Redis.
- **Bare `node server.js` with systemd**: works, but Docker gives the same environment everywhere and
  keeps it apart from the other app.

## Consequences
- I own restarts and updates: `restart: unless-stopped` handles crashes and reboots. HTTPS is
  Cloudflare's job (ADR 0010), so there are no certificates or open ports to manage.
- Building on the VM takes a few minutes; building in GitHub Actions for arm64 is an option later.
