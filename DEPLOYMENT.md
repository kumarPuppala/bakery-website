# Deployment Guide

The recommended setup is a **single web service**: Express serves the API and the
built Angular app from the same origin. One deploy, no CORS headaches, and the
production bundle calls `/api` automatically.

```
Browser ──► Express (Node 22) ──► MongoDB Atlas
              ├── /api/*
              └── Angular build (index.html + assets)
```

## Environment variables

| Variable | Required | Example | Notes |
|---|---|---|---|
| `MONGODB_URI` | yes | `<your-atlas-connection-string>` | Atlas connection string |
| `JWT_SECRET` | yes | output of `openssl rand -hex 32` | Rotating it logs everyone out |
| `CORS_ORIGINS` | no | `https://bakery.example.com` | Comma-separated allow-list; not needed for same-origin |
| `PORT` | no | `3000` | Most platforms inject this |
| `ADMIN_NAME` | no | `Bakery Admin` | Used by `npm run seed:admin` |
| `ADMIN_EMAIL` | no | `admin@bakery.example.com` | Used by `npm run seed:admin` |
| `ADMIN_PASSWORD` | for `seed:admin` | strong random password | Rejected if missing, weak, or a known placeholder |
| `NODE_ENV` | no | `production` | Set by the Docker image |

## MongoDB Atlas

1. Create a free cluster at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Add a database user with read/write access to `bakery`.
3. Under **Network Access**, allow your host. Render/Railway have no fixed IP on
   free tiers, so use `0.0.0.0/0` and rely on strong database credentials.
4. Copy the driver connection string and set it as `MONGODB_URI`.

## Option A — Render / Railway (Docker)

The repository root contains a multi-stage `Dockerfile` that:

1. builds the Angular app (`npm ci && npm run build`),
2. installs backend production dependencies,
3. serves both from Express.

**Render**

1. **New → Web Service**, connect the repository.
2. Runtime: **Docker**, Dockerfile path: `Dockerfile`.
3. Health check path: `/api/health`.
4. Add `MONGODB_URI`, `JWT_SECRET`, and optionally `CORS_ORIGINS`.
5. Deploy.

**Railway**

1. **New Project → Deploy from GitHub repo**.
2. Railway detects the `Dockerfile` at the root automatically.
3. Add the same environment variables and deploy.

### Seed the deployed database

Run these once from the platform shell:

```bash
cd /app/bakery_backend
npm run seed        # 8 sample menu items
npm run seed:admin  # creates/updates the admin from ADMIN_* env vars
```

Then sign in at `/login` with the admin email/password and open `/admin`.

## Option B — Native Node host (no Docker)

Set the service root to the repository root and use:

```bash
# Build
cd bakery_website-angular-main && npm ci && npm run build
cd ../bakery_backend && npm ci --omit=dev

# Start
cd bakery_backend && npm start
```

The backend resolves the Angular build at
`../bakery_website-angular-main/dist/bakery-frontend/browser`, so keep the
directory layout intact. If the build is missing, only the API is served.

## Option C — Split hosting (Vercel/Netlify + Render API)

Use this only if you want the frontend on a CDN:

1. Set `src/environments/environment.prod.ts` → `apiUrl: 'https://your-api.example.com/api'`.
2. Rebuild the frontend and deploy `dist/bakery-frontend/browser`.
3. On the API, set `CORS_ORIGINS=https://your-frontend-domain`.
4. Add an SPA rewrite so deep links (`/menu`, `/account`) return `index.html`.

## Docker Compose (local production simulation)

```bash
cd /path/to/bakery-website
echo "JWT_SECRET=$(openssl rand -hex 32)" > .env
echo "ADMIN_PASSWORD=$(openssl rand -base64 18)" >> .env
docker compose up --build -d
docker compose exec app npm run seed
docker compose exec app npm run seed:admin
open http://localhost:3000
```

Mongo data persists in the `mongo-data` volume. Stop with `docker compose down`
(add `-v` to delete the database).

## Tests before shipping

```bash
# Backend integration tests (needs MongoDB on 127.0.0.1:27017)
cd bakery_backend
npm test

# Frontend unit tests
cd ../bakery_website-angular-main
npx ng test --watch=false
```

Backend tests use a separate `bakery_test` database and refuse to run against a
database whose name does not contain `bakery_test`.

## Production checklist

- [ ] `JWT_SECRET` is long, random, and not committed.
- [ ] Admin password is strong and not a demo/placeholder value; admin account seeded.
- [ ] `MONGODB_URI` points at Atlas (or a managed MongoDB), not localhost.
- [ ] `CORS_ORIGINS` lists only real frontend origins (omit for same-origin).
- [ ] No `.env` files are committed; `.gitignore` covers them.
- [ ] Menu seeded and spot-checked at `/menu`.
- [ ] Register → order → account history flow tested on the deployed URL.
- [ ] Admin dashboard loads and can update an order status.
- [ ] Health check `/api/health` returns `200` and the host monitors it.
- [ ] Backups enabled on MongoDB Atlas.
