# Deploying Portfolio27 (production on the Oracle ARM VM)

Production runs the same single container as staging ([deploy.md](deploy.md)), on the Oracle Cloud
Always Free ARM VM, behind the VM's existing Cloudflare Tunnel. Why: [ADR 0002](../docs/adr/0002-self-host-docker-oracle.md),
[ADR 0010](../docs/adr/0010-cloudflare-tunnel.md). Do the steps in
[launch-checklist.md](../docs/launch-checklist.md) first: real content, secrets and the domain.

All commands run on the VM, from the repo root, unless said otherwise.

## 1. Prerequisites

- The VM (arm64, Ubuntu or Oracle Linux) with Docker Engine and the Compose plugin:
  `docker compose version` should work. On Ubuntu: `sudo apt install docker.io docker-compose-v2 docker-buildx` (the
  Dockerfile's cache mounts need BuildKit); on Oracle Linux, Docker's own repository for RHEL. Then
  `sudo usermod -aG docker $USER` and log in again.
- git, and outbound internet (the image build downloads fonts and packages).
- `cloudflared` already running on the VM for its tunnel (it serves your other sites).
- Disk: about 2 GB free for the build; the running image is about 250 MB.

## 2. Get the code

```
git clone <repo-url> portfolio27
cd portfolio27
git checkout <release-tag>
```

Deploy a tag (for example `v1.0.0`) rather than a branch, so a rollback has a name to go back to.

## 3. The settings file

```
cp .env.example .env
chmod 600 .env
```

Edit `.env`:

| Variable                                                           | Production value                                                                                            |
| ------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------- |
| `SITE_URL`                                                         | `https://<your-domain>` (no trailing slash)                                                                 |
| `NOINDEX`                                                          | leave empty (staging sets `1`)                                                                              |
| `GITHUB_USER`, `GITHUB_TOKEN`                                      | your username; a fine-grained token with public read-only access                                            |
| `STRAVA_CLIENT_ID`, `STRAVA_CLIENT_SECRET`, `STRAVA_REFRESH_TOKEN` | from your Strava API app (the refresh token is only the first one; newer ones are saved in the data volume) |
| `LASTFM_API_KEY`, `LASTFM_USER`                                    | optional                                                                                                    |
| `DATA_DIR`                                                         | leave empty (it is `/app/data`, the volume)                                                                 |

Every live-data variable is optional: an empty one means that source shows its fallback. `.env` is
never committed and never copied into the image (`.dockerignore` excludes it).

## 4. Build and start

```
docker compose --env-file .env -f deploy/compose.yaml up -d --build
```

`--env-file .env` lets Compose read `SITE_URL` and `NOINDEX` for the build. That matters once the
proposed branch `proposal/site-url-build-arg` is merged (absolute share-image URLs); until then it
changes nothing. The build runs natively on the ARM VM (a few minutes on the free shape). Then
check it:

```
docker compose -f deploy/compose.yaml ps
curl -s localhost:3000/api/health
```

`ps` shows `web` as `healthy` within a minute; the curl prints `{"status":"ok"}`.

## 5. The tunnel

The VM's tunnel already exists. Add a public hostname for the site:

1. Cloudflare dashboard → Zero Trust → Networks → Tunnels → the VM's tunnel → Public Hostname.
2. Hostname: `<your-domain>` (and `www` if you want it, redirected with a Cloudflare rule).
   Service: `http://localhost:3000` (or `http://web:3000` if `cloudflared` runs in Docker on the
   same network, see [deploy.md §6](deploy.md#6-cloudflare-tunnel)).
3. Open the domain; then check `/sitemap.xml`, `/robots.txt` (it should allow crawling) and a shared
   link preview (the Open Graph image).

The app listens on `127.0.0.1` only; the VM's firewall needs no new port.

## 6. Updates

```
docker tag portfolio27:latest portfolio27:previous
git fetch --tags && git checkout <new-tag>
docker compose --env-file .env -f deploy/compose.yaml up -d --build
```

The `portfolio-data` volume (live-data cache and the Strava token) is kept across updates.

## 7. Roll back

```
docker tag portfolio27:previous portfolio27:latest
docker compose -f deploy/compose.yaml up -d --no-build
```

Or check out the previous tag and rebuild.

## 8. Back up the data

The volume holds one SQLite file, `portfolio.db`. Everything in it can be fetched again except the
latest Strava refresh token (Strava rotates it; if it is lost, authorise the app again and put the
new token in `.env`). A weekly copy is enough:

```
docker compose -f deploy/compose.yaml exec web node -e "require('node:fs').rmSync('/app/data/backup.db',{force:true}); new (require('node:sqlite').DatabaseSync)('/app/data/portfolio.db').exec(\"VACUUM INTO '/app/data/backup.db'\")"
docker compose -f deploy/compose.yaml cp web:/app/data/backup.db ./portfolio-backup-$(date +%F).db
```

`VACUUM INTO` writes a consistent copy while the site runs (it needs an empty target, so the
command removes the last one first). Keep the copies off the VM, and as privately as `.env`: they
hold the live Strava refresh token.

## 9. Logs and checks

- Logs: `docker compose -f deploy/compose.yaml logs -f web`. Live-data failures show as one line
  each, like `[live] github:commits: refresh failed (status 403)`, never with tokens.
- A source that stays on its fallback: check its variables in `.env`, restart
  (`docker compose -f deploy/compose.yaml up -d`), and watch the logs on the next page view.
- Everything else: [deploy.md §9](deploy.md#9-logs-and-troubleshooting).
