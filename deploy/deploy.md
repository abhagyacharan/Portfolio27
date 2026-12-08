# Deploying Portfolio27 (staging on the home server)

The site runs as one Docker container. A Cloudflare Tunnel gives it a public address, so you do not
open any ports on your router. Why: [ADR 0002](../docs/adr/0002-self-host-docker-oracle.md) and
[ADR 0010](../docs/adr/0010-cloudflare-tunnel.md).

Production on the Oracle VM: [production.md](production.md). On staging, set `NOINDEX=1` in
`.env` so search engines skip it.

All commands run on the server, from the repo root, unless said otherwise.

## 1. Prerequisites

- Linux with Docker Engine and the Docker Compose plugin (`docker compose version` should work).
- git.
- A Cloudflare account with your domain, and a tunnel running on this machine (step 6).

## 2. Get the code

```
git clone <repo-url> portfolio27
cd portfolio27
git checkout <branch-or-tag>
```

## 3. Create the settings file

```
cp .env.example .env
```

Edit `.env`. Set `SITE_URL` to the public address, for example `https://staging.example.com`.
`.env` is never committed. The sitemap and robots.txt read `SITE_URL` when the container runs, so
changing it needs only a restart, not a rebuild.

## 4. Build and start

```
docker compose -f deploy/compose.yaml up -d --build
```

The first build downloads fonts, so the server needs internet access while building.

## 5. Check it works

```
docker compose -f deploy/compose.yaml ps
curl -s localhost:3000/api/health
```

`ps` should show the `web` service as `healthy` (give it up to a minute after start), and the curl
should print `{"status":"ok"}`.

## 6. Cloudflare Tunnel

1. In the Cloudflare dashboard go to Zero Trust, then Networks, then Tunnels.
2. Create a tunnel on this machine, or reuse the one already there.
3. Add a public hostname, for example `staging.<your-domain>`, with service `http://localhost:3000`.
4. Open the hostname in a browser.

If `cloudflared` itself runs in Docker, `localhost` points at its own container. Either use the
host's address in the service URL, or put `cloudflared` and `web` on the same Docker network and use
`http://web:3000`.

The compose file binds the app to `127.0.0.1` only, so nothing else on the network can reach it.

## 7. Update

```
git pull
docker compose -f deploy/compose.yaml up -d --build
```

Data in the `portfolio-data` volume (the live-data cache) is kept across updates.

## 8. Roll back

Before updating, keep the running image under a second name:

```
docker tag portfolio27:latest portfolio27:previous
```

To go back, either check out the previous tag or commit and rebuild:

```
git checkout <previous-tag-or-commit>
docker compose -f deploy/compose.yaml up -d --build
```

or retag the saved image and start it without building:

```
docker tag portfolio27:previous portfolio27:latest
docker compose -f deploy/compose.yaml up -d --no-build
```

## 9. Logs and troubleshooting

- Logs: `docker compose -f deploy/compose.yaml logs -f web`
- Health failing: read the logs, then run `docker inspect --format '{{json .State.Health}}' portfolio27-web-1`
  to see the last check results. The check calls `/api/health` inside the container.
- Port 3000 already in use: stop whatever uses it (`ss -ltnp | grep 3000`), or change the left side
  of the port mapping in `deploy/compose.yaml` (for example `127.0.0.1:3100:3000`) and point the
  tunnel at that port.
- Build fails while fetching fonts: check the server's internet access and retry.
- Site shows the Cloudflare error page: the tunnel is up but cannot reach the app. Check the service
  URL in the tunnel's public hostname and that `docker compose ps` shows `web` running.

## 10. Building for the Oracle VM (arm64)

The Oracle VM is arm64, and a typical PC is x86_64. Simplest: clone the repo on the VM and run the
same steps there, so it builds natively. Or cross-build on your PC:

```
docker buildx build --platform linux/arm64 -t portfolio27:arm64 .
```

The VM uses its own existing tunnel. Production setup is phase 5.
