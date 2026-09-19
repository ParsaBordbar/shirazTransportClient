# Shiraz Transport Client

This is the official repo for the Shiraz Transport client app(s), formerly Shiraz Metro.

## Devs Guide

### Structure

<img width="772" height="2056" alt="metroClient" src="https://github.com/user-attachments/assets/c4cd2b5e-8f51-4355-8471-20fd949431f3" />

## Deployment

Production: **https://shiraz-transport.bbrand.ir** — static Vite build served by nginx.
API: `VITE_API_BASE_URL=https://dev-metro.bbrand.ir/api/v2` (from `.env` on the server).

Same flow as bt-mvp: `.githooks/post-merge` runs `deploy/deploy-client.sh` after every
`git pull` — installs deps (bun or npm, `HUSKY=0`), builds, rsyncs `dist/` to
`/var/www/shiraz-transport` (previous hashed `assets/` kept 7 days so open PWAs
don't 404 on their precache).

**Prerequisite:** DNS `A` record `shiraz-transport.bbrand.ir` → server IP.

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

`deploy/nginx/shiraz-transport.bbrand.ir.conf`: SPA fallback to `index.html` (react-router),
immutable caching for `/assets/*`, `no-cache` for `index.html` / `sw.js` / `manifest.webmanifest`
so PWA updates land on next visit, gzip, basic security headers. Certbot edits it in place
to add TLS; the script never overwrites it afterwards unless `FORCE_NGINX=1`.

### CORS

The client calls `dev-metro.bbrand.ir` from origin `shiraz-transport.bbrand.ir`; the API must
send `Access-Control-Allow-Origin` for it. If not possible, uncomment the `/api/` proxy block
in the nginx config, set `VITE_API_BASE_URL=/api/v2` in `.env`, rerun `deploy/deploy-client.sh`.
