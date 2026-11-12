# Shiraz Transport Client

This is the official repo for the Shiraz Transport client app(s), formerly Shiraz Metro.

## Devs Guide

### Structure

<img width="772" height="2056" alt="metroClient" src="https://github.com/user-attachments/assets/c4cd2b5e-8f51-4355-8471-20fd949431f3" />

## Deployment

Production: **https://shiraz-trasnport.ir** — static Vite build served by nginx.
Mirror: **https://gh.shiraz-trasnport.ir** — same build on GitHub Pages (see below).
API: `VITE_API_BASE_URL=https://api.shiraz-trasnport.ir/api/v2` (from `.env` on the server).

Same flow as bt-mvp: `.githooks/post-merge` runs `deploy/deploy-client.sh` after every
`git pull` — installs deps (bun or npm, `HUSKY=0`), builds, rsyncs `dist/` to
`/var/www/shiraz-transport` (previous hashed `assets/` kept 7 days so open PWAs
don't 404 on their precache).

**Prerequisite:** DNS `A` record `shiraz-trasnport.ir` → server IP.

### First time (server bootstrap)

```bash
git clone https://github.com/ParsaBordbar/shirazMetroClient.git /opt/shiraz-transport
cd /opt/shiraz-transport
sudo CERTBOT_EMAIL=you@example.com ./deploy/deploy.sh
```

`deploy/deploy.sh` installs nginx / certbot / Node if missing, sets
`git config core.hooksPath .githooks`, seeds `.env` if absent, runs
`deploy/deploy-client.sh`, installs the nginx site config, gets a Let's Encrypt cert
(certbot webroot; the nginx conf references the cert paths directly).

Options (env vars): `DOMAIN=...`, `BRANCH=main`, `API_BASE_URL=...` (only used to seed a
missing `.env`), `PULL=0` (deploy working tree as-is), `FORCE_NGINX=1` (overwrite installed
nginx config).

### Every deploy after

```bash
cd /opt/shiraz-transport && git pull
```

The post-merge hook builds and publishes. Manual redeploy without pulling:
`sh deploy/deploy-client.sh`. To change the API URL, edit `.env` on the server and rerun it.
Don't create `.env.production` on the server — Vite would let it override `.env`
(the deploy script deletes it if found).

If the hook doesn't fire after `git pull`, check `git config core.hooksPath` prints
`.githooks` — a plain `npm install` (husky `prepare`) resets it to `.husky/_`.

### What nginx does

`deploy/nginx/shiraz-trasnport.ir.conf`: SPA fallback to `index.html` (react-router),
immutable caching for `/assets/*`, `no-cache` for `index.html` / `sw.js` / `manifest.webmanifest`
so PWA updates land on next visit, gzip, basic security headers. Certbot edits it in place
to add TLS; the script never overwrites it afterwards unless `FORCE_NGINX=1`.

### CORS

The client calls `api.shiraz-trasnport.ir` from origins `shiraz-trasnport.ir` and
`gh.shiraz-trasnport.ir`; the API must
send `Access-Control-Allow-Origin` for it. If not possible, uncomment the `/api/` proxy block
in the nginx config, set `VITE_API_BASE_URL=/api/v2` in `.env`, rerun `deploy/deploy-client.sh`.

### GitHub Pages mirror

`.github/workflows/deploy-pages.yml` builds and publishes on every push to `main`
(or manually via _Run workflow_). It copies `index.html` to `404.html` so
react-router deep links work, and writes `CNAME` for the custom domain.

One-time setup:

1. Repo **Settings → Pages → Source: GitHub Actions**.
2. DNS `CNAME` record `gh.shiraz-trasnport.ir` → `parsabordbar.github.io`. On
   Cloudflare keep it **DNS only** (grey cloud) until Pages has issued its
   certificate, then tick _Enforce HTTPS_ in the Pages settings.

Optional repo variables (**Settings → Secrets and variables → Actions → Variables**):
`VITE_API_BASE_URL` (default `https://api.shiraz-trasnport.ir/api/v2`) and
`PAGES_DOMAIN` (default `gh.shiraz-trasnport.ir`).
