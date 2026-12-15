# Deploying Portfolio27 (production on the Oracle ARM VM)

Production runs the same single container as staging ([deploy.md](deploy.md)), on the Oracle Cloud
Always Free ARM VM, behind the VM's existing Cloudflare Tunnel. Why: [ADR 0002](../docs/adr/0002-self-host-docker-oracle.md),
[ADR 0010](../docs/adr/0010-cloudflare-tunnel.md). Do the steps in
[launch-checklist.md](../docs/launch-checklist.md) first: real content, secrets and the domain.

All commands run on the VM, in `~/portfolio27`, unless said otherwise.

## 1. Prerequisites

- The VM (arm64, Ubuntu or Oracle Linux) with Docker Engine and the Compose plugin:
  `docker compose version` should work. On Ubuntu: `sudo apt install docker.io docker-compose-v2 docker-buildx` (the
  Dockerfile's cache mounts need BuildKit); on Oracle Linux, Docker's own repository for RHEL. Then
  `sudo usermod -aG docker $USER` and log in again.
- git, and outbound internet (the image build downloads fonts and packages).
- `cloudflared` already running on the VM for its tunnel (it serves your other sites).
- Disk: about 2 GB free for the build; the running image is about 250 MB.

## 2. Get the code

The repo is public, so the VM clones it with no login:

```
cd ~
git clone https://github.com/abhagyacharan/Portfolio27.git portfolio27
cd portfolio27
```

## 3. The settings file

```
cp .env.example .env
chmod 600 .env
```

Edit `.env`:

| Variable                                                           | Production value                                                                                            |
| ------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------- |
| `SITE_URL`                                                         | `https://abhagyacharan.xyz` (no trailing slash)                                                             |
| `NOINDEX`                                                          | leave empty (staging sets `1`)                                                                              |
| `GITHUB_USER`, `GITHUB_TOKEN`                                      | your username; a fine-grained token with public read-only access                                            |
| `STRAVA_CLIENT_ID`, `STRAVA_CLIENT_SECRET`, `STRAVA_REFRESH_TOKEN` | from your Strava API app (the refresh token is only the first one; newer ones are saved in the data volume) |
| `LISTENBRAINZ_USER`                                                | optional: your ListenBrainz username (no key)                                                               |
| `DATA_DIR`                                                         | leave empty (it is `/app/data`, the volume)                                                                 |

Every live-data variable is optional: an empty one means that source shows its fallback. `.env` is
never committed and never copied into the image (`.dockerignore` excludes it).

## 4. Deploy

```
./deploy/deploy.sh
```

It pulls the latest `main`, builds the image on the VM (a few minutes on the free ARM shape),
starts the container and waits until it reports healthy. It uses two Compose files:
`deploy/compose.yaml` (the app) and `deploy/compose.prod.yaml` (production on this VM):

- **The tunnel.** The VM has one Cloudflare Tunnel connector for every app, in `~/oracle-tunnel`
  on host networking (not part of this repo or of Ledge). It reaches each app on the VM's own
  ports, so the portfolio publishes `127.0.0.1:3001` and its route is `http://localhost:3001`.
- **Ports.** Ledge holds `127.0.0.1:3000` and Trackr `127.0.0.1:3100`. Changing the portfolio's
  port means changing its route in Cloudflare at the same time, or the site gives a 502. Never
  start a cloudflared from this repo.
- **Memory.** The container is capped at 512 MiB (`mem_limit` in `deploy/compose.yaml`, the same
  as Trackr's app), so it cannot crowd out the other apps. It idles near 120 MiB; check with
  `docker stats --no-stream`.

Check it: `curl -s localhost:3001/api/health` prints `{"status":"ok"}`.

## 5. The public hostname (once)

1. Cloudflare dashboard → Zero Trust → Networks → Tunnels → `oracle` → Routes → Add.
2. Subdomain empty, domain `abhagyacharan.xyz`, type `HTTP`, URL `localhost:3001`.
3. Open https://abhagyacharan.xyz; then check `/sitemap.xml`, `/robots.txt` (it should allow
   crawling) and a shared link preview (the Open Graph image).

## 6. Updates

After pushing to `main`, on the VM:

```
cd ~/portfolio27 && ./deploy/deploy.sh
```

`./deploy/deploy.sh v1.0.1` deploys a tag instead. The `portfolio-data` volume (live-data cache,
Strava token, album covers) is kept across updates. A change to `.env` needs a deploy too.

## 7. Roll back

```
./deploy/deploy.sh --rollback
```

It goes back to the image that ran before the last deploy, with no rebuild.
