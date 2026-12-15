# Our Bakery — Angular storefront

Angular 21 (standalone components, zoneless, signals) storefront for the bakery
website. Talks to the Express API in `../bakery_backend`.

## Features

- Menu with search, category filters, sorting, item details, and cart
- JWT authentication: login, register, session hydration, route guards
- Checkout with pickup, delivery (address + phone), or dine-in; order confirmation and account order history
- Admin dashboard: live stats, order status updates, menu CRUD, contact inbox
- Responsive bakery-themed UI with skeleton loaders, toasts, and empty states

## Prerequisites

- Node.js 22 LTS (recommended; odd-numbered Node versions are not supported by
  Angular tooling long-term)
- The backend running at `http://localhost:3000` and MongoDB available

## Development

```bash
npm ci
npm start
```

Open `http://localhost:4200`. The dev API URL is configured in
`src/environments/environment.ts` (`http://localhost:3000/api`).

Backend setup, seeding, and roles are documented in
[`../bakery_backend/README.md`](../bakery_backend/README.md).

## Tests

```bash
npx ng test --watch=false
```

Unit tests cover the auth service, guards, interceptor, and rendered components.
The suite runs in jsdom via Vitest; `src/test-setup.ts` supplies an in-memory
Storage implementation for Node 25 compatibility.

## Production build

```bash
npx ng build
```

The production configuration replaces `environment.ts` with
`environment.prod.ts`, where `apiUrl` is `/api` — the Express server serves the
built app and API from the same origin. Output:
`dist/bakery-frontend/browser`.

## Project layout

```
src/app/
  admin/               Admin dashboard (orders, menu, messages)
  auth/                AuthService, interceptor, guards, login/register
  account/             Profile + order history
  cart/                Cart and checkout
  menu/                Menu listing, filters, item modal
  order-confirmation/  Post-checkout receipt
  services/            API services (menu, orders, cart, contact)
  shared/toast/        Global toast notifications
```

Deployment (Render/Railway, Atlas, Docker) is covered in
[`../DEPLOYMENT.md`](../DEPLOYMENT.md).
