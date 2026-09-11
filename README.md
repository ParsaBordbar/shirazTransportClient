# Shiraz Transport Client

This is the official repo for the Shiraz Transport client app(s), formerly Shiraz Metro.

## Devs Guide

### Structure

<img width="772" height="2056" alt="metroClient" src="https://github.com/user-attachments/assets/c4cd2b5e-8f51-4355-8471-20fd949431f3" />

## Deployment

Production: **https://shiraz-transport.bbrand.ir** — static Vite build served by nginx.

Everything happens on the server via `deploy/deploy.sh`: installs nginx / certbot / Node
if missing, pulls the branch, writes `.env.production`, builds, publishes `dist/` to
`/var/www/shiraz-transport`, installs the nginx site config, gets a Let's Encrypt cert.

**Prerequisite:** DNS `A` record `shiraz-transport.bbrand.ir` → server IP.

### First time

```bash
git clone https://github.com/ParsaBordbar/shirazMetroClient.git /opt/shiraz-transport
cd /opt/shiraz-transport
sudo CERTBOT_EMAIL=you@example.com ./deploy/deploy.sh
```

### Every deploy after

```bash
cd /opt/shiraz-transport && sudo ./deploy/deploy.sh
```

Options (env vars): `BRANCH=main`, `API_BASE_URL=https://metro.bbrand.ir/api/v2`,
`PULL=0` (deploy working tree as-is), `FORCE_NGINX=1` (overwrite installed nginx config).

### What nginx does

`deploy/nginx/shiraz-transport.bbrand.ir.conf`: SPA fallback to `index.html` (react-router),
immutable caching for `/assets/*`, `no-cache` for `index.html` / `sw.js` / `manifest.webmanifest`
so PWA updates land on next visit, gzip, basic security headers. Certbot edits it in place
to add TLS; the script never overwrites it afterwards unless `FORCE_NGINX=1`.

### CORS

The client calls `metro.bbrand.ir` from origin `shiraz-transport.bbrand.ir`; the API must
send `Access-Control-Allow-Origin` for it. If not possible, uncomment the `/api/` proxy block
in the nginx config and deploy with `API_BASE_URL=/api/v2`.
