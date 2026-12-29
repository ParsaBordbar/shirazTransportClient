#!/bin/sh
# Build and publish the client. Called by .githooks/post-merge after every
# `git pull`, or by hand:  sh deploy/deploy-client.sh
#
# Env overrides:
#   SHIRAZ_WWW=/var/www/shiraz-transport   nginx web root
#   API_BASE_URL=https://...               seeds .env if the file is missing
set -e

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
WWW="${SHIRAZ_WWW:-/var/www/shiraz-transport}"
API_BASE_URL="${API_BASE_URL:-https://api.shiraz-transport.ir/api/v2}"

if command -v bun >/dev/null 2>&1; then
  INSTALL_CMD="bun install"
  RUN_CMD="bun run"
else
  INSTALL_CMD="npm install"
  RUN_CMD="npm run"
fi

echo "┌── Deploy client"
cd "$ROOT"

# .env is the single source of VITE_API_BASE_URL on the server. Vite's
# production mode lets .env.production override it, so drop any stale copy
# the old deploy.sh wrote.
if [ ! -f .env ]; then
  echo "├── No .env, seeding VITE_API_BASE_URL=$API_BASE_URL"
  printf 'VITE_API_BASE_URL=%s\n' "$API_BASE_URL" > .env
elif grep -q 'shiraz-trasnport\.ir' .env; then
  echo "├── Updating legacy shiraz-trasnport.ir API hostname"
  sed -i 's/shiraz-trasnport\.ir/shiraz-transport.ir/g' .env
fi
if [ -f .env.production ]; then
  echo "├── Removing stale .env.production (would shadow .env)"
  rm -f .env.production
fi
echo "├── Using $(grep '^VITE_API_BASE_URL=' .env || echo 'VITE_API_BASE_URL unset!')"

echo "├── Installing deps ($INSTALL_CMD)..."
HUSKY=0 $INSTALL_CMD

# The voice model + VAD are not in git (gitignored, ~32 MB); fetch and
# sha256-verify them or the built app's voice download 404s in production.
echo "├── Fetching TinyASR voice assets..."
node scripts/fetch-tinyasr-assets.mjs

echo "├── Building..."
$RUN_CMD build
[ -f dist/index.html ] || { echo "└── ❌ build produced no dist/index.html"; exit 1; }

echo "├── Built. Syncing dist -> $WWW"
mkdir -p "$WWW"

if command -v rsync >/dev/null 2>&1; then
  # Hashed chunks from the previous build stay for a week: a browser or PWA
  # still holding the old sw.js would 404 on them and fail its precache.
  rsync -a --delete --exclude 'assets/' dist/ "$WWW/"
  rsync -a dist/assets/ "$WWW/assets/"
  find "$WWW/assets" -type f -mtime +7 -delete 2>/dev/null || true
else
  cp -r dist/. "$WWW/"
fi

if id www-data >/dev/null 2>&1; then
  chown -R www-data:www-data "$WWW" 2>/dev/null || true
fi

echo "└── Client deployed ✅ ($(git -C "$ROOT" rev-parse --short HEAD))"
