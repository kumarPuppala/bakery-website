# Bakery Website — Upgrade & Authentication Roadmap

> Frontend: `bakery_website-angular-main` (Angular 21, standalone components)
> Backend: `bakery_backend` (Express 4 + Mongoose 7 + MongoDB)
>
> **Status:** Phase 0 ✅ · Phase 1 ✅ · Phase 2 ✅ · Phase 3 ✅ · Phase 4 ✅ · Phase 5 ✅ · Phase 6 ✅

---

## 1. Current State Assessment

### What works
- Home, Menu, About, Contact pages
- Menu loaded from API with local fallback data
- Cart persisted in `localStorage`
- Orders saved to MongoDB (all as `guest`)
- Backend also serves the production Angular build on port 3000

### Gaps & issues found
| Area | Issue |
|---|---|
| Auth | No users, no login, no protected routes. Checkout hardcodes `userId: 'guest'` |
| Security | Menu write endpoints (`POST/PUT/DELETE`) and `GET /api/orders` are **public** |
| Config | API URL hardcoded in `order.service.ts`; CORS origins hardcoded |
| Code quality | `console.log` noise, duplicated fallback menu data, no shared types |
| UX | `alert()` for errors, no search/filter, no loading skeletons, no order history |
| Data | Orders not linked to a user, no order status lifecycle |
| Ops | No validation layer, no error middleware, no tests, no `.env.example` |

---

## 2. Target Architecture

### Authentication — JWT + roles
- `User` model: `name`, `email` (unique), `passwordHash`, `role` (`customer` | `admin`)
- `bcryptjs` password hashing (12 rounds), passwords never returned by the API
- `jsonwebtoken` access token (24h) containing `{ sub, role }`
- Express `auth` middleware verifies `Authorization: Bearer <token>`
- `requireAdmin` middleware for management endpoints
- Angular `HttpInterceptor` attaches token automatically
- Functional `authGuard` / `adminGuard` protect routes
- `AuthService` holds current user in a signal, hydrates from `localStorage`

### New API surface
| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | public | Create account → returns token + user |
| POST | `/api/auth/login` | public | Email + password → token + user |
| GET | `/api/auth/me` | logged in | Restore session / validate token |
| GET | `/api/orders/mine` | logged in | Current user's order history |
| GET | `/api/orders` | admin | All orders |
| PATCH | `/api/orders/:id/status` | admin | Update order status |
| POST/PUT/DELETE | `/api/menu/*` | admin | Menu management |

### New frontend routes
| Route | Guard | Page |
|---|---|---|
| `/login` | guest only | Sign in form |
| `/register` | guest only | Create account |
| `/account` | auth | Profile + order history |
| `/admin` | admin | Dashboard (menu CRUD, orders) |

---

## 3. Implementation Phases

### Phase 0 — Groundwork (S)
- Centralize API base URL (use `environment.apiUrl` everywhere)
- Remove `console.log` noise; extract shared `MenuItem`/`Order` types
- Add `ToastService` (replace `alert()`), 404 page, lazy-loaded routes
- Make `CartService` safe when `localStorage` is unavailable

### Phase 1 — Auth backend (M)
- Install `bcryptjs`, `jsonwebtoken`; add `JWT_SECRET` to `.env` + `.env.example`
- `models/User.js`, `routes/auth.js` (register / login / me)
- `middleware/auth.js` (`auth`, `requireAdmin`)
- Protect: order creation (auth), order listing (admin), menu writes (admin)
- Link `Order` to `User` (`userId` ObjectId, `userName`/`userEmail` snapshot)
- Add `status` to orders: `placed → preparing → ready → completed/cancelled`
- Seed an admin account (`admin@bakery.local`)
- Security: `helmet`, `express-rate-limit` on auth routes, input validation

### Phase 2 — Auth frontend (M)
- `AuthService` with signals (`currentUser`, `isLoggedIn`, `isAdmin`)
- `auth.interceptor.ts` (attach Bearer token; handle 401 → logout + redirect)
- `auth.guard.ts`, `admin.guard.ts`, `guest.guard.ts`
- Login page + Register page (reactive forms, inline validation)
- Navbar: Login/Register vs user menu (Account, Logout), cart item badge
- Checkout requires login; order uses real user; redirect back to cart after login
- Session hydration via `GET /api/auth/me` on app start

### Phase 3 — Accounts & order history (S–M)
- `GET /api/orders/mine` + `GET /api/orders/:id` (owner or admin)
- Account page: profile card + order history with status badges
- Order confirmation screen after checkout (order number, status, total)

### Phase 4 — Admin dashboard (M)
- Admin layout with sidebar; stats cards (orders today, revenue, menu count)
- Menu CRUD UI (create/edit/delete, image URL preview)
- Orders table with status updates and filters

### Phase 5 — UX & visual upgrade (M)
- Brand refresh: palette, typography, hero section, card design, footer
- Menu: category tags, search, sort, item detail view
- Skeleton loaders, empty states, toast notifications
- Fully responsive navbar (mobile drawer), accessible focus states
- Contact form → backend `/api/contact` (stores messages) + admin inbox (optional)

### Phase 6 — Quality & shipping (S–M)
- Backend validation + centralized error handler + consistent JSON errors
- Tests: auth flow (supertest), guards/interceptor (frontend)
- Updated README with setup, roles, API docs; `.env.example`
- Optional: Docker Compose, deployment guide (Render/Railway + Vercel)
- Checkout fulfilment: pickup / delivery / dine-in with validated address and phone, shown in confirmation, account history, and admin

---

## 4. Acceptance Criteria for Auth (Phase 1–2)

- [x] Register with valid data → account created, auto-logged in, navbar shows name
- [x] Duplicate email → clear inline error
- [x] Login with wrong password → friendly error, no token leaked
- [x] Passwords stored only as bcrypt hashes; never in API responses
- [x] Protected API without token → `401`; wrong role → `403`
- [x] Checkout while logged out → redirected to `/login`, then back to cart
- [x] Orders are linked to the logged-in user and visible in `/account`
- [x] Admin sees `/admin`; customer gets `403`/redirect
- [x] Expired/invalid token → auto-logout with message
- [x] Security: helmet, rate-limited auth, validated inputs, allow-listed CORS
- [x] Checkout captures pickup / delivery / dine-in; delivery requires phone + address; details appear in confirmation, order history, and admin

---

## 5. Suggested Build Order

1. Phase 0 (cleanup) — quick wins, no behavior change
2. Phase 1 + 2 (authentication) — the core ask
3. Phase 3 (accounts & orders) — makes auth meaningful
4. Phase 4 (admin) — management
5. Phase 5 (UX polish) — visual "next level"
6. Phase 6 (quality & ship) — production readiness
