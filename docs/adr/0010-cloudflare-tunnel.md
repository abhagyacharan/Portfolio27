# 0010. Cloudflare Tunnel in front; no reverse proxy on the server

- Status: accepted
- Date: 2026-12-07

## Context
Something has to take a visitor's `https://` request and hand it to the portfolio container, and the
Oracle VM already hosts another app. That app is already reached through a **Cloudflare Tunnel**: a
`cloudflared` process on the VM keeps an outgoing connection to Cloudflare, and Cloudflare sends
requests back down it. Cloudflare handles HTTPS at its edge.

## Decision
Serve the portfolio through the same tunnel: add one public hostname (the portfolio's domain) pointing
at the portfolio container (for example `http://localhost:3000`, or `http://portfolio:3000` if
`cloudflared` runs in Docker on the same network). Staging on the home server uses its own tunnel, so
it needs no port forwarding on the home router.

## Alternatives considered
- **Caddy on the VM** (holds ports 80/443, gets certificates, routes by domain): works, but adds a
  service, open ports and certificates we don't need when Cloudflare already does the job.
- **Exposing the container's port directly**: no HTTPS, IP exposed; not for a public site.

## Consequences
- No inbound ports to open, no certificates to manage, and the VM's IP stays hidden.
- Cloudflare caching helps static files; set it to respect our cache headers and never cache HTML
  that includes live data for long.
- The site depends on Cloudflare and the `cloudflared` process; if the tunnel drops, the site is
  down. `cloudflared` runs as a service with restart on failure.
- Visitor IPs arrive in the `CF-Connecting-IP` header if they're ever needed (they aren't in v1).
