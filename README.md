<img width="1470" height="801" alt="image" src="https://github.com/user-attachments/assets/cf032abd-b83c-471e-a044-4ac3cd95a22c" />

# Shiraz Transport Client

This is the official repo for the Shiraz Transport client app(s), formerly Shiraz Metro.

| Resource             | Link                                                                                  |
| -------------------- | ------------------------------------------------------------------------------------- |
| **Live app**         | [shiraz-transport.ir](https://shiraz-transport.ir)                                    |
| GitHub Pages mirror  | [gh.shiraz-transport.ir](https://gh.shiraz-transport.ir)                              |
| **Free backend API** | [api.shiraz-transport.ir/api/v2](https://api.shiraz-transport.ir/api/v2)              |
| API documentation    | [Swagger UI](https://api.shiraz-transport.ir/swagger/)                                |
| API source code      | [ParsaBordbar/shirazMetroBackend](https://github.com/ParsaBordbar/shirazMetroBackend) |

> **Using this code?** You're welcome to — it's GPL-3.0. In return, the licence asks you to
> credit the team: keep a visible "Built on Shiraz Transport" attribution naming the people
> below and linking back here. See [Licence](#licence).

<a id="team"></a>

## Contributors

Shiraz Transport is built by volunteers.

| Contributor                                                       | Role               |
| ----------------------------------------------------------------- | ------------------ |
| [Parsa Bordbar](https://github.com/ParsaBordbar)                  | Backend & frontend |
| [Seyed Mohammad Amin Mosavat](https://github.com/MohammadMosavat) | Frontend           |
| [Soroush Bagherieh](https://github.com/SorooshBa)                 | Deployment & CI/CD |
| [Alireza Saadatmand](https://github.com/AlirezaSaadatmand)        | Testing & ideas    |
| [Sadegh Ghasemi](https://github.com/Sadesm)                       | Testing & ideas    |

See also the [GitHub contributors page](https://github.com/ParsaBordbar/shirazMetroClient/graphs/contributors).

## Devs Guide

### Backend API

For local development with the free hosted API, copy [`.env.example`](.env.example) to `.env`. It sets the base URL used by the Vite client.

```dotenv
VITE_API_BASE_URL=https://api.shiraz-transport.ir/api/v2
```

## Deployment

Production: **https://shiraz-transport.ir** — static Vite build served by nginx.
Mirror: **https://gh.shiraz-transport.ir** — same build on GitHub Pages (see below).
API: `VITE_API_BASE_URL=https://api.shiraz-transport.ir/api/v2` (from `.env` on the server).

Same flow as bt-mvp: `.githooks/post-merge` runs `deploy/deploy-client.sh` after every
`git pull` — installs deps (bun or npm, `HUSKY=0`), builds, rsyncs `dist/` to
`/var/www/shiraz-transport` (previous hashed `assets/` kept 7 days so open PWAs
don't 404 on their precache).

**Prerequisite:** DNS `A` records `shiraz-transport.ir` and `metro.fsfp.ir` → server IP.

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

The HTTPS certificate must cover both `shiraz-transport.ir` and `metro.fsfp.ir`.
The bootstrap requests both names on a fresh install. On an existing server, after
pointing both DNS records at the server, expand the certificate and install the updated
site config:

```bash
sudo certbot certonly --webroot -w /var/www/certbot --cert-name shiraz-transport.ir \
  -d shiraz-transport.ir -d metro.fsfp.ir
sudo cp deploy/nginx/shiraz-transport.ir.conf /etc/nginx/sites-available/shiraz-transport.ir.conf
sudo nginx -t && sudo systemctl reload nginx
```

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

`deploy/nginx/shiraz-transport.ir.conf`: SPA fallback to `index.html` (react-router),
immutable caching for `/assets/*`, `no-cache` for `index.html` / `sw.js` / `manifest.webmanifest`
so PWA updates land on next visit, gzip, basic security headers. Certbot edits it in place
to add TLS; the script never overwrites it afterwards unless `FORCE_NGINX=1`.

### CORS

The client calls `api.shiraz-transport.ir` from origins `shiraz-transport.ir` and
`gh.shiraz-transport.ir`; the API must
send `Access-Control-Allow-Origin` for it. If not possible, uncomment the `/api/` proxy block
in the nginx config, set `VITE_API_BASE_URL=/api/v2` in `.env`, rerun `deploy/deploy-client.sh`.

### GitHub Pages mirror

`.github/workflows/deploy-pages.yml` builds and publishes on every push to `main`
(or manually via _Run workflow_). It copies `index.html` to `404.html` so
react-router deep links work, and writes `CNAME` for the custom domain.

One-time setup:

1. Repo **Settings → Pages → Source: GitHub Actions**.
2. DNS `CNAME` record `gh.shiraz-transport.ir` → `parsabordbar.github.io`. On
   Cloudflare keep it **DNS only** (grey cloud) until Pages has issued its
   certificate, then tick _Enforce HTTPS_ in the Pages settings.

Optional repo variables (**Settings → Secrets and variables → Actions → Variables**):
`VITE_API_BASE_URL` (default `https://api.shiraz-transport.ir/api/v2`) and
`PAGES_DOMAIN` (default `gh.shiraz-transport.ir`).

## Android store packaging (Trusted Web Activity)

The web client is a Vite PWA; this repository does not contain an Android project or a
prebuilt APK/AAB. Its generated `manifest.webmanifest` is served from the production
site, and `https://shiraz-transport.ir/` is the canonical app origin. To distribute it
through Google Play as a Trusted Web Activity (TWA):

1. Choose a permanent Android application ID and versioning, then initialize the
   Android wrapper from the deployed manifest using [Bubblewrap](https://developer.chrome.com/docs/android/trusted-web-activity/).
   Generate an APK for local/sideload testing and a signed Android App Bundle (AAB) for
   Google Play submission using the Android SDK/JDK.
2. Publish `/.well-known/assetlinks.json` on `https://shiraz-transport.ir/` with the
   chosen application ID and the SHA-256 fingerprint of the **Play App Signing
   certificate**. The domain association must match the key used for the Play-distributed
   app; the upload-key fingerprint is not a substitute when Play App Signing is enabled.
   See [Digital Asset Links setup](https://developers.google.com/digital-asset-links/v1/getting-started).
3. Verify the association and TWA launch against the production origin, then complete
   the Play Console listing, policy/data-safety declarations, and store graphics. Do not
   add `assetlinks.json` until the final application ID and signing certificate are known.

The manifest intentionally has no `screenshots`, shortcuts, file/protocol handlers,
share target, widgets, related native-app declarations, or rating ID: the repository
does not provide dedicated, verified UI screenshots for the manifest or implement those
features. Store listing graphics and Android metadata are prepared separately from the
web manifest.

## Licence

Code: [GNU GPL v3](LICENSE) with one additional term under GPL section 7(b).
Anything built on this code — a fork, a modified copy, an app reusing part of it, or a
site that serves any of these — must keep this attribution visible in its README, about
page, credits screen or footer:

```
Built on Shiraz Transport
by Parsa Bordbar, Seyed Mohammad Amin Mosavat, Soroush Bagherieh,
Alireza Saadatmand, Sadegh Ghasemi and the Shiraz Transport contributors
https://github.com/ParsaBordbar/shirazMetroClient
```

It must also keep the copyright notices and the in-app contributors list intact. Otherwise
it is plain GPL-3.0: you may use, change and redistribute it, and redistributed changes must
be released under the same licence with source.

Map data © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors (ODbL).
Transit data comes from the [Shiraz Transport API](https://github.com/ParsaBordbar/shirazMetroBackend),
which has its own licence and attribution term.
