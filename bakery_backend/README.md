# Bakery Backend API

Express.js backend API for the Bakery website with MongoDB and JWT authentication.

## Setup Instructions

### 1. MongoDB

Use a local MongoDB instance (default) or a MongoDB Atlas cluster.

Local:
```
mongodb://127.0.0.1:27017/bakery
```

Atlas (free tier available):
1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) and create a cluster.
2. Click **Connect** → **Drivers** → **Node.js** and copy the connection string.
   It includes your cluster host and database user — keep it private and never
   commit it.

### 2. Environment Setup

1. Create a `.env` file in the backend directory:
   ```bash
   cp .env.example .env
   ```

2. Fill in the values:
   ```
   MONGODB_URI=mongodb://127.0.0.1:27017/bakery
   PORT=3000
   JWT_SECRET=<generate with: openssl rand -hex 32>
   CORS_ORIGINS=http://localhost:4200,http://localhost:3000
   ADMIN_NAME=Bakery Admin
   ADMIN_EMAIL=admin@bakery.local
   ADMIN_PASSWORD=replace-with-a-strong-password
   ```

### 3. Install Dependencies

```bash
npm install
```

### 4. Seed the Database (Optional)

Populate the menu with sample items:

```bash
npm run seed
```

Create or update the admin account (set `ADMIN_PASSWORD` in `.env` first —
`seed:admin` refuses missing, weak, or placeholder passwords):

```bash
npm run seed:admin
```

Sign in with the `ADMIN_EMAIL` and `ADMIN_PASSWORD` you configured.

### 5. Start the Server

Development with auto-reload:
```bash
npm run dev
```

Production:
```bash
npm start
```

The server starts at `http://localhost:3000` and also serves the built Angular app.
Build the frontend first when running in production mode:

```bash
cd ../bakery_website-angular-main
npm ci
npm run build
```

If the build is absent, the API still works and non-API routes return JSON 404s.

## Testing

Integration tests use Node's built-in test runner + Supertest against a real
MongoDB instance. They run in a separate database (`bakery_test` by default) and
refuse to run unless the database name contains `bakery_test`.

```bash
npm test
```

The suite covers registration/login/duplicate emails, JWT protection and role
checks, menu CRUD validation, order ownership, server-side pricing, fulfilment
validation, status updates, contact inbox permissions, and consistent error responses. Set
`MONGODB_URI_TEST` to point at another test database if needed.

Frontend unit tests live in the Angular project:

```bash
cd ../bakery_website-angular-main
npx ng test --watch=false
```

## Deployment

See [`../DEPLOYMENT.md`](../DEPLOYMENT.md) for a Render/Railway walkthrough,
MongoDB Atlas setup, Docker Compose, environment variables, and a production
checklist. A root `Dockerfile` and `docker-compose.yml` build the Angular app and
serve it from this Express server.

## Authentication

Protected endpoints expect a JWT in the `Authorization` header:

```
Authorization: Bearer <token>
```

- Tokens are issued by `/api/auth/register` and `/api/auth/login` and expire after 24 hours.
- Passwords are hashed with bcrypt (12 rounds) and never returned by the API.
- Roles: `customer` and `admin`.

## API Endpoints

### Auth
| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Create a customer account |
| POST | `/api/auth/login` | Public | Sign in and receive a token |
| GET | `/api/auth/me` | Logged in | Return the current user |

### Menu
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/menu` | Public | List all menu items |
| GET | `/api/menu/:id` | Public | Get one menu item |
| POST | `/api/menu` | Admin | Create a menu item |
| PUT | `/api/menu/:id` | Admin | Update a menu item |
| DELETE | `/api/menu/:id` | Admin | Delete a menu item |

### Orders
| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/orders` | Logged in | Place an order (prices and total are read from the menu, never from the client) |
| GET | `/api/orders/mine` | Logged in | Current user's orders |
| GET | `/api/orders/:id` | Owner or admin | Get a single order |
| GET | `/api/orders` | Admin | All orders |
| PATCH | `/api/orders/:id/status` | Admin | Update status (`placed`, `preparing`, `ready`, `completed`, `cancelled`) |

`POST /api/orders` accepts the items plus fulfilment details:

```json
{
  "items": [{ "id": 2, "qty": 1 }],
  "fulfillment": "delivery",
  "contactPhone": "+1 555 010 2030",
  "address": {
    "line1": "12 Rose Lane",
    "line2": "Apt 4",
    "city": "Portland",
    "state": "OR",
    "postalCode": "97205",
    "instructions": "Ring twice"
  },
  "notes": "Birthday order"
}
```

- `fulfillment` is `pickup` (default), `delivery`, or `dineIn`.
- Delivery requires `contactPhone` and `address.line1`, `address.city`, `address.postalCode`.
- `tableNumber` is optional for dine-in.
- Item names, prices, and the total always come from the menu — never the request.

### Contact
| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/contact` | Public | Send a contact message (stored in MongoDB) |
| GET | `/api/contact` | Admin | List all contact messages |

### Health Check
```
GET /api/health
```

## Security Notes

- `helmet` sets security headers.
- Auth endpoints are rate-limited (30 requests per 15 minutes per IP).
- Allowed CORS origins are configured with `CORS_ORIGINS`.
- Menu write endpoints and order management require the `admin` role.
- Order totals are recalculated on the server; client-supplied totals are ignored.
- Delivery orders require a phone number and a validated address.

## MongoDB Atlas Tips

- **Free Tier Limits**: 512 MB storage, 3 shared cluster options
- **Connection Strings**: Always keep your connection string secret
- **IP Whitelist**: Add your machine's IP to MongoDB Atlas Network Access
- **Database Name**: The database will be created automatically when you first insert data

## Troubleshooting

### Connection Error: "Invalid connection string"
- Verify your username and password are URL-encoded
- Check that the cluster name is correct

### Cannot connect to MongoDB
- Ensure your IP address is whitelisted in MongoDB Atlas
- Check that MONGODB_URI is correctly set in `.env`
- Verify the network connection

### Port already in use
- Change the PORT in `.env` to an available port (e.g., 3001)
