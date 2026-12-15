# Our Bakery 🥐

A full-stack bakery storefront: browse the menu, order for pickup, delivery, or
dine-in, and track your orders. Includes a complete admin dashboard for orders,
menu items, and contact messages.

**Stack:** Angular 21 (standalone, zoneless, signals) · Express · MongoDB · JWT

## Features

**Storefront**
- Menu with search, category filters, sorting, item details, and cart
- Register / login with JWT sessions and route guards
- Checkout with **pickup / takeaway**, **delivery** (validated address + phone), or **dine-in**
- Order confirmation, account profile, and order history
- Contact form with server-side validation

**Admin dashboard** (`/admin`, admin role only)
- Live stats: orders today, revenue today, pending orders, menu count
- Orders table with status filtering and status updates
- Menu CRUD with categories
- Contact message inbox

**Quality**
- 25 backend integration tests (Node test runner + Supertest)
- 33 frontend unit tests (Vitest + jsdom)
- Centralized JSON error handling and shared input validation
- Server-side order pricing — client totals are ignored
- Helmet, rate-limited auth, CORS allow-list, bcrypt password hashing

## Project layout

```
bakery_website-angular-main/   Angular storefront
bakery_backend/                Express API + MongoDB models
Dockerfile                     Multi-stage build (Angular + Express)
docker-compose.yml             App + MongoDB for local production simulation
DEPLOYMENT.md                  Render/Railway + Atlas deployment guide
ROADMAP.md                     Build history and acceptance criteria
```

## Run locally

Prerequisites: Node 22 LTS, npm, and MongoDB running on `127.0.0.1:27017`.

```bash
# 1. Backend
cd bakery_backend
cp .env.example .env          # set JWT_SECRET and ADMIN_PASSWORD
npm ci
npm run seed                  # sample menu
npm run seed:admin            # uses ADMIN_EMAIL / ADMIN_PASSWORD from .env
npm run dev                   # http://localhost:3000

# 2. Frontend (new terminal)
cd bakery_website-angular-main
npm ci
npm start                     # http://localhost:4200
```

See [`bakery_backend/README.md`](bakery_backend/README.md) for environment
variables and the full API reference.

## Tests

```bash
cd bakery_backend && npm test
cd bakery_website-angular-main && npx ng test --watch=false
```

Backend tests use a separate `bakery_test` database and refuse to run against a
database whose name does not contain `bakery_test`.

## Deploy

The recommended setup is a single Docker web service: Express serves both the
API and the built Angular app, with MongoDB Atlas for data. Step-by-step
instructions for Render, Railway, Atlas, and Docker Compose are in
[`DEPLOYMENT.md`](DEPLOYMENT.md).

## Admin access

The admin account is created by `npm run seed:admin` using `ADMIN_EMAIL` and
`ADMIN_PASSWORD` from your `.env`. The script rejects missing, weak, or
placeholder passwords, and never prints the password.
