#!/usr/bin/env bash
# Serves dist/ with config/nginx.conf.erb in the nginx Docker image, the way
# the Heroku nginx buildpack does, and checks caching and security headers.
# Needs ruby (erb), docker, curl and a build in dist/ (npm run build).
set -euo pipefail
cd "$(dirname "$0")/.."

port=8089
name=skdvin-nginx-check
work=$(mktemp -d)
trap 'docker rm -f "$name" >/dev/null 2>&1 || true; rm -rf "$work"' EXIT

asset=$(cd dist && ls assets/*.js | head -1)
[ -n "$asset" ] || { echo "no build in dist/: run npm run build" >&2; exit 1; }

# pid file under /app as on the dyno; root "dist" resolves against /etc/nginx.
# Plain "nginx" as command: the image adds -g "daemon off;", which the config sets.
PORT=$port erb config/nginx.conf.erb >"$work/nginx.conf"
docker run -d --name "$name" -p "127.0.0.1:$port:$port" \
  -v "$work/nginx.conf:/etc/nginx/nginx.conf:ro" \
  -v "$PWD/dist:/etc/nginx/dist:ro" \
  --tmpfs /app nginx:stable-alpine nginx >/dev/null

for _ in $(seq 50); do
  curl -s -o /dev/null "http://127.0.0.1:$port/" && break
  sleep 0.2
done

failures=0
# check PATH STATUS CACHE_CONTROL ("-" for none)
check() {
  local path=$1 status=$2 cache=$3 headers
  headers=$(curl -s -o /dev/null -D - -H 'X-Forwarded-Proto: https' "http://127.0.0.1:$port$path" | tr -d '\r')
  local fail=()
  grep -q "^HTTP/1.1 $status" <<<"$headers" || fail+=("status != $status")
  if [ "$cache" = - ]; then
    ! grep -qi '^cache-control:' <<<"$headers" || fail+=("unexpected Cache-Control")
  else
    grep -qix "cache-control: $cache" <<<"$headers" || fail+=("Cache-Control != $cache")
  fi
  # Error responses get no add_header (no "always"), as before
  if [ "$status" = 200 ]; then
    for h in Content-Security-Policy Referrer-Policy Strict-Transport-Security \
      X-Content-Type-Options X-Frame-Options; do
      grep -qi "^$h:" <<<"$headers" || fail+=("missing $h")
    done
  fi
  if [ ${#fail[@]} -eq 0 ]; then
    echo "ok   $path"
  else
    echo "FAIL $path: ${fail[*]}"
    echo "$headers" | sed 's/^/     /'
    failures=$((failures + 1))
  fi
}

check / 200 no-cache
check /index.html 200 no-cache
check /de/home 200 no-cache
check "/$asset" 200 "public, max-age=31536000, immutable"
check /assets/missing-abc123.js 404 -
check /manifest.webmanifest 200 -

[ "$failures" -eq 0 ] || { docker logs "$name" 2>&1 | tail -20; exit 1; }
