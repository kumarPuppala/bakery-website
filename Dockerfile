# syntax=docker/dockerfile:1

# ---- Build the Angular storefront ----
FROM node:22-alpine AS frontend-build
WORKDIR /app/bakery_website-angular-main
COPY bakery_website-angular-main/package.json bakery_website-angular-main/package-lock.json ./
RUN npm ci
COPY bakery_website-angular-main/ ./
RUN npm run build

# ---- Runtime: Express API + built storefront ----
FROM node:22-alpine AS runtime
WORKDIR /app/bakery_backend
ENV NODE_ENV=production
ENV PORT=3000

COPY bakery_backend/package.json bakery_backend/package-lock.json ./
RUN npm ci --omit=dev

COPY bakery_backend/ ./
COPY --from=frontend-build /app/bakery_website-angular-main/dist /app/bakery_website-angular-main/dist

EXPOSE 3000

# Run the API as the unprivileged `node` user.
USER node

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3000/api/health').then((r) => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["node", "server.js"]
