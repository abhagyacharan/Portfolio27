# Portfolio27

The personal portfolio of Aela Bhagya Charan: a clean site with
two tabs. On Work, one detail from each project floats around the name and flies into its app as you
scroll, where it works. Life is rides, trips, music and hobbies. The text is always enough on its own.

- **How it all works, in plain words: [docs/how-it-works.md](docs/how-it-works.md)**
- Product: [docs/prd.md](docs/prd.md)
- Design system: [DESIGN.md](DESIGN.md)
- Changing words, projects, trips or photos: [docs/content-guide.md](docs/content-guide.md)
- Adding rides and trips with a form: [docs/studio.md](docs/studio.md)
- Architecture: [docs/architecture.md](docs/architecture.md), and why: [docs/adr/](docs/adr/)
- How it got here: [docs/build-log.md](docs/build-log.md)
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

Push to `main`: GitHub checks and builds it, and the server picks it up within minutes
([deploy/production.md](deploy/production.md)). Staging and the Docker
setup: [deploy/deploy.md](deploy/deploy.md).

## Repo layout

See [docs/architecture.md §3](docs/architecture.md#3-repo-layout-and-why).
