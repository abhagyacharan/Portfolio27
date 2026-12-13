#!/usr/bin/env bash
# Deploys the portfolio on the Oracle VM. Run from anywhere in the repo:
#
#   ./deploy/deploy.sh            # the latest main from GitHub
#   ./deploy/deploy.sh v1.0.1     # a tag (or any branch or commit)
#   ./deploy/deploy.sh --rollback # back to the version that ran before the last deploy
#
# It rebuilds and restarts only the portfolio container; Ledge is not touched. The data volume
# (live-data cache, Strava token, album covers) is kept across deploys.
set -euo pipefail

cd "$(dirname "$0")/.."
COMPOSE=(docker compose --env-file .env -f deploy/compose.yaml -f deploy/compose.prod.yaml)

if [[ ! -f .env ]]; then
  echo "No .env here. Create it first: cp .env.example .env && chmod 600 .env, then fill it in." >&2
  exit 1
fi

wait_healthy() {
  local id status
  id="$("${COMPOSE[@]}" ps -q web)"
  for _ in $(seq 1 40); do
    status="$(docker inspect --format '{{.State.Health.Status}}' "$id" 2>/dev/null || echo missing)"
    if [[ "$status" == healthy ]]; then return 0; fi
    sleep 3
  done
  echo "The container did not report healthy (last status: $status). Recent logs:" >&2
  "${COMPOSE[@]}" logs --tail 40 web >&2
  return 1
}

if [[ "${1:-}" == --rollback ]]; then
  docker image inspect portfolio27:previous >/dev/null 2>&1 || { echo "No previous image to roll back to." >&2; exit 1; }
  docker tag portfolio27:previous portfolio27:latest
  "${COMPOSE[@]}" up -d --no-build
  wait_healthy
  echo "Rolled back. The site is running the previous version."
  exit 0
fi

REF="${1:-origin/main}"
git fetch --tags --prune origin
git checkout --quiet --detach "$REF"
echo "Deploying $(git describe --tags --always) ($(git log -1 --format='%h %s'))"

# Keep the running version so --rollback has something to go back to.
if docker image inspect portfolio27:latest >/dev/null 2>&1; then
  docker tag portfolio27:latest portfolio27:previous
fi

"${COMPOSE[@]}" up -d --build
if wait_healthy; then
  docker image prune -f >/dev/null
  echo "Done. The site is healthy: curl -s localhost:3001/api/health"
else
  echo "Roll back with: ./deploy/deploy.sh --rollback" >&2
  exit 1
fi
