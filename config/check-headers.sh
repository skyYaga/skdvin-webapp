#!/usr/bin/env bash
# Checks caching, security headers and the SPA fallback of the Cloudflare
# setup (wrangler.jsonc, worker/index.js, dist/_headers).
#   config/check-headers.sh              serves dist/ with `wrangler dev`
#   config/check-headers.sh https://...  checks a deployed site
# Needs curl and, without a URL, a build in dist/ (npm run build).
# config/check-nginx.sh does the same for the Heroku nginx config.
set -euo pipefail
cd "$(dirname "$0")/.."

asset=$(cd dist 2>/dev/null && ls assets/*.js | head -1 || true)
base=${1:-}

if [[ -z "$base" ]]; then
  [[ -n "$asset" ]] || { echo "no build in dist/: run npm run build" >&2; exit 1; }
  port=8787
  log=$(mktemp)
  # The installed wrangler (npm ci), never one npx would fetch
  [[ -x node_modules/.bin/wrangler ]] || { echo "wrangler missing: run npm ci" >&2; exit 1; }
  WRANGLER_SEND_METRICS=false node_modules/.bin/wrangler dev --ip 127.0.0.1 --port "$port" >"$log" 2>&1 &
  pid=$!
  trap 'kill "$pid" 2>/dev/null || true; rm -f "$log"' EXIT
  base="http://127.0.0.1:$port"
  for _ in $(seq 120); do
    curl -s -o /dev/null "$base/" && break
    kill -0 "$pid" 2>/dev/null || { cat "$log" >&2; exit 1; }
    sleep 0.5
  done
else
  base=${base%/}
  # A deployed site: take an asset name from its index.html
  asset=$(curl -s "$base/" | grep -o 'assets/[^"]*\.js' | head -1)
  [[ -n "$asset" ]] || { echo "no script asset found in $base/" >&2; exit 1; }
fi

failures=0
# check PATH STATUS CACHE_CONTROL ("-" for none) [BODY_REGEX]
check() {
  local path=$1 status=$2 cache=$3 body_regex=${4:-} out headers body
  out=$(mktemp)
  headers=$(curl -s -o "$out" -D - "$base$path" | tr -d '\r')
  body=$(head -c 4096 "$out")
  rm -f "$out"
  local fail=()
  grep -Eq "^HTTP/[0-9.]+ $status( |$)" <<<"$headers" || fail+=("status != $status")
  if [[ "$cache" == - ]]; then
    ! grep -qi '^cache-control:' <<<"$headers" || fail+=("unexpected Cache-Control")
  else
    grep -qix "cache-control: $cache" <<<"$headers" || fail+=("Cache-Control != $cache")
  fi
  if [[ "$status" == 200 ]]; then
    for h in Content-Security-Policy Referrer-Policy Strict-Transport-Security \
      X-Content-Type-Options X-Frame-Options; do
      grep -qi "^$h:" <<<"$headers" || fail+=("missing $h")
    done
  fi
  if [[ -n "$body_regex" ]] && ! grep -Eq "$body_regex" <<<"$body"; then
    fail+=("body !~ $body_regex")
  fi
  if [[ ${#fail[@]} -eq 0 ]]; then
    echo "ok   $path"
  else
    echo "FAIL $path: ${fail[*]}"
    echo "$headers" | sed 's/^/     /'
    failures=$((failures + 1))
  fi
}

app='<div id="app"'
check / 200 no-cache "$app"
check /de/home 200 no-cache "$app"
check /en/appointments/verify 200 no-cache "$app"
check "/$asset" 200 "public, max-age=31536000, immutable"
# Not index.html: a browser would cache that HTML for a year as a script
check /assets/missing-abc123.js 404 -
check /manifest.webmanifest 200 no-cache
# The rules file itself is not served: the request falls back to index.html
check /_headers 200 no-cache "$app"

[[ "$failures" -eq 0 ]] || exit 1
