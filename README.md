# Portfolio27

The personal portfolio of Aela Bhagya Charan: a fast, readable site with a small live 3D room on the
home page. The text is always enough on its own; the room is the extra.

- Product: [docs/prd.md](docs/prd.md)
- Architecture: [docs/architecture.md](docs/architecture.md)
- Working agreement for contributors and agents: [CLAUDE.md](CLAUDE.md)

## Requirements

- Node 26
- pnpm (the exact version is in `package.json`)

## Run locally

```
pnpm install
pnpm dev
```

Open http://localhost:3000. Copy `.env.example` to `.env.local` if you need to change settings.

## Checks

```
pnpm typecheck && pnpm lint && pnpm format:check && pnpm test
```

End-to-end tests (desktop and phone) for anything that changes a page: `pnpm test:e2e`.

## Deploy

Docker image, compose file and the Cloudflare Tunnel setup: [deploy/deploy.md](deploy/deploy.md).

## Repo layout

See [docs/architecture.md §3](docs/architecture.md#3-repo-layout-and-why).
