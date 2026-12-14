# 0023. One tunnel connector for the whole VM

- Status: accepted
- Date: 2026-12-14

## Context
ADR 0022 joined the portfolio to Ledge's Docker network because the VM's only tunnel connector
ran inside Ledge. On 2026-12-14 the connector moved out of Ledge into its own Compose project
(`~/oracle-tunnel`, host networking), serving Ledge, the portfolio and Trackr through one
dashboard-managed tunnel, `oracle`.

## Decision
The portfolio publishes `127.0.0.1:3001` only and joins no other app's network. Its route in the
`oracle` tunnel is `abhagyacharan.xyz` → `http://localhost:3001`.

## Alternatives considered
- **Keep joining `ledge_default`**: the connector is no longer there, and the portfolio would fail
  to start whenever Ledge is down.

## Consequences
The portfolio no longer depends on Ledge. Its port and its Cloudflare route must change together.
No cloudflared ever runs from this repo: a second connector on the same tunnel breaks requests.
