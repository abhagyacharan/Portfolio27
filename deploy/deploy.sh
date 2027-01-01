#!/usr/bin/env bash
# Deploys the portfolio on the Oracle VM by hand. Normally nobody has to: GitHub builds every push to main
# and portfolio-deploy.timer runs it within about two minutes. Run this after changing .env or a file in
# deploy/, or to not wait for the timer:
#
#   ./deploy/deploy.sh
#
# To go back to an earlier version, set PORTFOLIO_TAG=<full commit SHA> in .env and run it; the timer keeps
# to that version until the line is taken out again.
#
# Only the portfolio container is touched. The data volume (live-data cache, Strava token, album covers)
# is kept across deploys.
set -euo pipefail

cd "$(dirname "$0")/.."
COMPOSE=(docker compose --env-file .env -f deploy/compose.yaml -f deploy/compose.prod.yaml)

wait_healthy() {
  local id status=missing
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

# In a function, so bash has read all of it before git replaces this file.
main() {
  if [[ ! -f .env ]]; then
    echo "No .env here. Create it first: cp .env.example .env && chmod 600 .env, then fill it in." >&2
    exit 1
  fi
  git fetch --prune origin
  git checkout --quiet --detach origin/main
  "${COMPOSE[@]}" pull --quiet
  "${COMPOSE[@]}" up -d
  if wait_healthy; then
    echo "Done. The site is healthy: $(curl -s localhost:3001/api/health)"
  else
    echo "To go back: set PORTFOLIO_TAG=<commit SHA of a good version> in .env and run this again." >&2
    exit 1
  fi
}
main "$@"
exit
