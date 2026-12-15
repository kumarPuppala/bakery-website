# 🍰 Bakery Website - Complete Setup Guide

## Overview

This project now consists of:
- **Frontend**: Angular app (port 4200)
- **Backend**: Node.js/Express API (port 3000)
- **Database**: MongoDB Atlas (Cloud)

---

## Step 1: Create MongoDB Atlas Account & Cluster

### 1.1 Sign Up
1. Visit [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Click **Try Free** and create an account
3. Verify your email

### 1.2 Create a Cluster
1. After login, click **Create a Deployment**
2. Choose **M0 Shared** (free tier)
3. Select your preferred cloud provider (AWS, Google Cloud, or Azure)
4. Choose a region close to you
5. Click **Create Deployment**

### 1.3 Create Database User
1. Go to **Database Access** in the left sidebar
2. Click **Add New Database User**
3. Create a username (e.g., `bakery_user`)
4. Choose **Password** authentication
5. Generate a secure password (save this!)
6. Click **Add User**

### 1.4 Whitelist IP Address
1. Go to **Network Access** in the left sidebar
2. Click **Add IP Address**
3. Click **Allow Access from Anywhere** (for development) or enter your specific IP
4. Click **Confirm**

---

## Step 2: Get MongoDB Connection String

1. In MongoDB Atlas, go to **Databases** → **Clusters**
2. Find your cluster and click **Connect**
3. Select **Drivers**
4. Choose **Node.js** as the driver
5. Copy the connection string (looks like):
   ```
   mongodb+srv://bakery_user:PASSWORD@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```

**Replace `PASSWORD` with your actual password (URL-encoded if special characters)**

---

## Step 3: Setup Backend

### 3.1 Navigate to Backend
```bash
cd /Users/KumarPuppala/workplace/bakery_backend
```

### 3.2 Create `.env` File
```bash
cp .env.example .env
```

### 3.3 Update `.env` with Your MongoDB URI
Edit `.env` and replace:
```
MONGODB_URI=mongodb+srv://bakery_user:your_password@cluster0.xxxxx.mongodb.net/bakery?retryWrites=true&w=majority
PORT=3000
```

**Important**: Replace `your_password` with the actual password you created in Step 1.3

### 3.4 Install Dependencies
```bash
npm install
```

This installs:
- `express`: Web framework
- `mongoose`: MongoDB connection library
- `cors`: Cross-Origin Resource Sharing
- `dotenv`: Environment variables

### 3.5 Test Backend Connection
```bash
npm start
```

You should see:
```
✅ MongoDB connected successfully
🚀 Server is running on http://localhost:3000
```

If there's an error, check:
- MongoDB connection string is correct
- Password is URL-encoded
- Your IP is whitelisted in MongoDB Atlas
- Username and password are correct

### 3.6 Seed Initial Data
In a new terminal, run:
```bash
cd /Users/KumarPuppala/workplace/bakery_backend
node seed.js
```

You should see:
```
✅ Seeded 8 menu items successfully!
```

Open [http://localhost:3000/api/menu](http://localhost:3000/api/menu) to verify the data is loaded.

---

## Step 4: Run Frontend

### 4.1 Navigate to Frontend
```bash
cd /Users/KumarPuppala/workplace/bakery_website-angular-main
```

### 4.2 Start Development Server
```bash
npm start
```

The browser should open at [http://localhost:4200](http://localhost:4200)

### 4.3 Test the Menu Page
1. Click **Menu** in the navigation
2. You should see 8 bakery items loading
3. If it shows "Backend is unavailable...", the backend isn't running

---

## Troubleshooting

### Frontend shows "Backend is unavailable"
- ✅ Check backend is running: `npm start` from backend folder
- ✅ Verify MongoDB is connected (check backend console)
- ✅ Check network tab in browser DevTools for API errors

### MongoDB Connection Fails
```
Error: connect ECONNREFUSED
```
- ✅ Check `MONGODB_URI` in `.env` is correct
- ✅ Check username and password
- ✅ Verify IP is whitelisted in MongoDB Atlas
- ✅ Check special characters in password are URL-encoded

### Port 3000/4200 Already in Use
- Kill the process: `lsof -i :3000` then `kill -9 <PID>`
- Or change PORT in `.env` and run on different port

---

## Project Structure

```
bakery_website-angular-main/        (Frontend)
├── src/
│   ├── app/
│   │   ├── menu/
│   │   │   ├── menu.ts              (Menu component)
│   │   │   ├── menu.html
│   │   │   └── menu.css
│   │   ├── services/
│   │   │   └── menu.service.ts      (API client)
│   │   └── app.routes.ts
│   └── environments/
│       └── environment.ts            (API URL configuration)
└── package.json

bakery_backend/                      (Backend)
├── models/
│   └── MenuItem.js                  (Database schema)
├── routes/
│   └── menu.js                      (API endpoints)
├── server.js                        (Main server file)
├── seed.js                          (Database seeder)
├── .env                             (Configuration - CREATE THIS)
├── .env.example                     (Template)
└── package.json
```

---

## API Documentation

### Get All Menu Items
```bash
curl http://localhost:3000/api/menu
```

### Get Single Item
```bash
curl http://localhost:3000/api/menu/1
```

### Add New Item
```bash
curl -X POST http://localhost:3000/api/menu \
  -H "Content-Type: application/json" \
  -d '{
    "id": 9,
    "name": "Croissants",
    "description": "Buttery baked croissants",
    "price": 3.5,
    "image": "https://example.com/croissant.jpg"
  }'
```

### Update Item
```bash
curl -X PUT http://localhost:3000/api/menu/1 \
  -H "Content-Type: application/json" \
  -d '{"price": 2.99}'
```

### Delete Item
```bash
curl -X DELETE http://localhost:3000/api/menu/1
```

---

## Next Steps

### For Production Deployment
1. Deploy backend to Heroku, Railway, or AWS
2. Update frontend environment with production API URL
3. Enable HTTPS
4. Set up CI/CD pipeline

### Add Authentication
- Install `jsonwebtoken` and `bcryptjs`
- Add user login/authentication routes
- Protect admin endpoints

### Add Shopping Cart
- Create cart collection in MongoDB
- Implement cart endpoints
- Add checkout functionality

---

## Support

For issues:
1. Check backend console for errors
2. Check browser console (F12)
3. Check MongoDB Atlas connection status
4. Verify `.env` file exists and has correct values

Happy baking! 🍪🧁
