#!/usr/bin/env bash
# Server bootstrap for shiraz-transport.ir. Run ON the server, as root.
# Idempotent: safe to re-run. Installs nginx / certbot / Node if missing,
# enables the post-merge auto-deploy hook, then runs deploy/deploy-client.sh.
#
# First time:
#   git clone https://github.com/ParsaBordbar/shirazMetroClient.git /opt/shiraz-transport
#   cd /opt/shiraz-transport && sudo ./deploy/deploy.sh
#
# Every later deploy: just `git pull` — .githooks/post-merge builds and publishes.
# Manual redeploy without pulling:  sh deploy/deploy-client.sh
#
# Env overrides:
#   DOMAIN=...                  site hostname (default shiraz-transport.ir)
#   BRANCH=main                 git branch to deploy
#   API_BASE_URL=https://...    seeds .env (VITE_API_BASE_URL) if the file is missing
#   CERTBOT_EMAIL=you@x.com     Let's Encrypt contact (omit → registered without email)
#   PULL=0                      skip git pull (deploy working tree as-is)
#   FORCE_NGINX=1               overwrite the installed nginx site config
set -euo pipefail

DOMAIN="${DOMAIN:-shiraz-transport.ir}"
WEB_ROOT="/var/www/shiraz-transport"
BRANCH="${BRANCH:-main}"
NODE_MAJOR_MIN=20

REPO_DIR="$(cd "$(dirname "$0")/.." && pwd)"
NGINX_SRC="$REPO_DIR/deploy/nginx/$DOMAIN.conf"
NGINX_DST="/etc/nginx/sites-available/$DOMAIN.conf"

log()  { printf '\n▸ %s\n' "$*"; }
die()  { printf '✗ %s\n' "$*" >&2; exit 1; }

[ "$(id -u)" -eq 0 ] || die "run as root: sudo $0"
command -v apt-get >/dev/null || die "this script targets Debian/Ubuntu (apt)"

# ---- system packages -------------------------------------------------------
log "system packages"
export DEBIAN_FRONTEND=noninteractive
apt-get update -qq
apt-get install -y -qq nginx certbot python3-certbot-nginx git rsync curl ca-certificates

# ---- node --------------------------------------------------------------------
node_ok=0
if command -v node >/dev/null; then
  major="$(node -v | sed 's/^v\([0-9]*\).*/\1/')"
  [ "$major" -ge "$NODE_MAJOR_MIN" ] && node_ok=1
fi
if [ "$node_ok" -eq 0 ]; then
  log "installing Node 22 (nodesource)"
  curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
  apt-get install -y -qq nodejs
fi
log "node $(node -v) / npm $(npm -v)"

# ---- source ------------------------------------------------------------------
cd "$REPO_DIR"
if [ "${PULL:-1}" = "1" ]; then
  log "git pull origin/$BRANCH"
  git fetch --quiet origin "$BRANCH"
  git checkout --quiet "$BRANCH"
  git reset --quiet --hard "origin/$BRANCH"
else
  log "PULL=0 → deploying working tree at $(git rev-parse --short HEAD)"
fi

# ---- auto-deploy hook ------------------------------------------------------
# husky (npm `prepare`) would otherwise point core.hooksPath at .husky/_.
log "enabling .githooks/post-merge"
git config core.hooksPath .githooks
chmod +x .githooks/post-merge deploy/deploy-client.sh

# ---- build + publish -------------------------------------------------------
log "deploy/deploy-client.sh"
SHIRAZ_WWW="$WEB_ROOT" sh deploy/deploy-client.sh
find "$WEB_ROOT" -type d -exec chmod 755 {} + -o -type f -exec chmod 644 {} +

# ---- nginx -------------------------------------------------------------------
if [ ! -f "$NGINX_DST" ] || [ "${FORCE_NGINX:-0}" = "1" ]; then
  log "installing nginx site config"
  cp "$NGINX_SRC" "$NGINX_DST"
else
  log "nginx site config already installed (FORCE_NGINX=1 to overwrite)"
fi
ln -sf "$NGINX_DST" "/etc/nginx/sites-enabled/$DOMAIN.conf"
rm -f /etc/nginx/sites-enabled/default
systemctl enable nginx >/dev/null 2>&1 || true

# ---- TLS -----------------------------------------------------------------------
# nginx conf references /etc/letsencrypt/live/$DOMAIN/. If missing, get it via
# webroot (the :80 server block serves /.well-known/acme-challenge/ from here).
mkdir -p /var/www/certbot
if [ -d "/etc/letsencrypt/live/$DOMAIN" ]; then
  log "TLS cert present"
else
  log "requesting Let's Encrypt cert for $DOMAIN (webroot)"
  if [ -n "${CERTBOT_EMAIL:-}" ]; then
    email_args=(-m "$CERTBOT_EMAIL")
  else
    email_args=(--register-unsafely-without-email)
  fi
  # temporary :80-only site so nginx can start without the cert
  cat > "$NGINX_DST" <<HTTP
server {
    listen 80;
    server_name $DOMAIN metro.fsfp.ir;
    location ^~ /.well-known/acme-challenge/ { root /var/www/certbot; }
    location / { return 503; }
}
HTTP
  nginx -t && systemctl restart nginx
  certbot certonly --webroot -w /var/www/certbot -d "$DOMAIN" -d metro.fsfp.ir --non-interactive --agree-tos "${email_args[@]}" \
    || die "certbot failed — are DNS records for $DOMAIN and metro.fsfp.ir pointing here?"
  cp "$NGINX_SRC" "$NGINX_DST"
fi
nginx -t
systemctl reload nginx

log "done → https://$DOMAIN  ($(git rev-parse --short HEAD))"
