# 0022. Share Ledge's tunnel network on the Oracle VM

- Status: superseded by 0023
- Date: 2026-12-13

## Context
Production runs on the same Oracle VM as Ledge. The VM's only Cloudflare Tunnel runs inside
Ledge's Compose project, on the Docker network `ledge_default`, so it cannot reach a port on the
VM itself. Ledge also holds the VM's `127.0.0.1:3000`. The repo is public, so the VM pulls it
with no login, the same way as Ledge.

## Decision
The portfolio container joins `ledge_default` as `portfolio27` (`deploy/compose.prod.yaml`), and
the tunnel routes `abhagyacharan.xyz` to `http://portfolio27:3000`. Its VM test port is 3001.
`deploy/deploy.sh` pulls, rebuilds, waits for healthy and can roll back.

## Alternatives considered
- **A second tunnel for the portfolio**: another cloudflared container and token for no gain.
- **Publishing a VM port for the tunnel**: the tunnel runs in Docker, so it would need Ledge's
  Compose file changed to reach the host.

## Consequences
Ledge is not changed, but the portfolio depends on `ledge_default` existing: if Ledge's project
is renamed or removed, change the network name in `deploy/compose.prod.yaml`.
