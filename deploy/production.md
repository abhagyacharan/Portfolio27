# Deploying Portfolio27 (production on the Oracle ARM VM)

GitHub builds the image of every push to `main`, and a timer on the VM pulls it: **after the one-time setup, merging is
deploying** ([ADR 0027](../docs/adr/0027-github-builds-the-server-pulls.md)). It is the setup Trackr has.

Production runs the same single container as staging ([deploy.md](deploy.md)), on the Oracle Cloud
Always Free ARM VM, behind the VM's existing Cloudflare Tunnel. Why: [ADR 0002](../docs/adr/0002-self-host-docker-oracle.md),
[ADR 0010](../docs/adr/0010-cloudflare-tunnel.md). Do the steps in
[launch-checklist.md](../docs/launch-checklist.md) first: real content, secrets and the domain.

All commands run on the VM, in `~/portfolio27`, unless said otherwise.

## 1. Prerequisites

- The VM (arm64, Ubuntu or Oracle Linux) with Docker Engine and the Compose plugin:
  `docker compose version` should work. On Ubuntu: `sudo apt install docker.io docker-compose-v2`; on Oracle Linux, Docker's own repository for RHEL. Then
  `sudo usermod -aG docker $USER` and log in again.
- git, and outbound internet.
- `cloudflared` already running on the VM for its tunnel (it serves your other sites).
- Disk: about 1 GB free. Nothing is built here; the image is about 250 MB.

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
| `GITHUB_USER`                                                      | your username                                                                                               |
| `STRAVA_CLIENT_ID`, `STRAVA_CLIENT_SECRET`, `STRAVA_REFRESH_TOKEN` | from your Strava API app (the refresh token is only the first one; newer ones are saved in the data volume) |
| `LISTENBRAINZ_USER`                                                | optional: your ListenBrainz username (no key)                                                               |
| `DATA_DIR`                                                         | leave empty (it is `/app/data`, the volume)                                                                 |

Every live-data variable is optional: an empty one means that source shows its fallback. `.env` is
never committed and never copied into the image (`.dockerignore` excludes it).

## 4. Deploy

```
./deploy/deploy.sh
```

It gets the files in `deploy/` from the latest `main`, pulls the image GitHub built, starts it and waits until it reports
healthy. It uses two Compose files: `deploy/compose.yaml` (the app) and `deploy/compose.prod.yaml` (production on this VM):

- **The tunnel.** The VM has one Cloudflare Tunnel connector for every app, in `~/oracle-tunnel`
  on host networking (not part of this repo or of Ledge). It reaches each app on the VM's own
  ports, so the portfolio publishes `127.0.0.1:3001` and its route is `http://localhost:3001`.
- **Ports.** Ledge holds `127.0.0.1:3000` and Trackr `127.0.0.1:3100`. Changing the portfolio's
  port means changing its route in Cloudflare at the same time, or the site gives a 502. Never
  start a cloudflared from this repo.
- **Memory.** The container is capped at 512 MiB (`mem_limit` in `deploy/compose.yaml`, the same
  as Trackr's app), so it cannot crowd out the other apps. It idles near 120 MiB; check with
  `docker stats --no-stream`.

Check it: `curl -s localhost:3001/api/health` prints `{"status":"ok","version":"<commit>"}`.

### The timer (once)

It checks for a new image every two minutes. The service assumes the user `ubuntu` and the folder
`/home/ubuntu/portfolio27`; change `User=` and `WorkingDirectory=` first if yours differ.

```
sudo cp deploy/systemd/portfolio-deploy.service deploy/systemd/portfolio-deploy.timer /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now portfolio-deploy.timer
systemctl list-timers portfolio-deploy.timer --no-pager
```

## 5. The public hostname (once)

1. Cloudflare dashboard → Zero Trust → Networks → Tunnels → `oracle` → Routes → Add.
2. Subdomain empty, domain `abhagyacharan.xyz`, type `HTTP`, URL `localhost:3001`.
3. Open https://abhagyacharan.xyz; then check `/sitemap.xml`, `/robots.txt` (it should allow
   crawling) and a shared link preview (the Open Graph image).

## 6. Updates

Push or merge to `main`. The checks run, the image is built, and the timer picks it up: a few minutes in all. Follow it under
Actions on GitHub. A push that changes only docs, tests or `deploy/` builds nothing.

- After a change to `.env` or a file in `deploy/`, run `./deploy/deploy.sh` on the VM: those are not in the image.
- To see what the timer did: `journalctl -u portfolio-deploy.service -n 20 --no-pager`.
- To build again without a push: GitHub → Actions → Image → Run workflow.

The `portfolio-data` volume (live-data cache, Strava token, album covers) is kept across updates.

## 7. Roll back

In `.env` on the VM, set the full commit SHA of a version that worked (GitHub → Commits), then deploy:

```
PORTFOLIO_TAG=<40-character SHA>
```

```
./deploy/deploy.sh
```

The timer stays on that version. Empty the line and deploy again to follow `main`. Versions from before 2026-12-31 were built on
the VM and are not in the registry.

## 8. Moving from building on the VM (once)

For the VM that ran the old `deploy.sh`. The site stays up; the restart takes a few seconds.

1. Merge the change to `main` and wait until **Image** is green under Actions on GitHub.
2. The image has to be public, so the VM can pull it without a password. Check on GitHub: your profile → Packages →
   `portfolio27`. If it says Private: Package settings → Change visibility → Public.
3. On the VM: `cd ~/portfolio27 && git fetch origin && git checkout --detach origin/main && ./deploy/deploy.sh`
4. Set up the timer (section 4).
