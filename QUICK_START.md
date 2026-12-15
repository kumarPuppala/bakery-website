# 🚀 Quick Start Guide

## 1. MongoDB Atlas Setup (5 minutes)

**Go to:** https://www.mongodb.com/cloud/atlas
1. Create free account
2. Create free M0 cluster
3. Create database user (save username & password!)
4. Whitelist your IP (Network Access)
5. Get connection string from Connect button

---

## 2. Setup Backend

```bash
# Navigate to backend
cd /Users/KumarPuppala/workplace/bakery_backend

# Create .env file
cp .env.example .env
```

**Edit `.env` and paste your MongoDB URI:**
```
MONGODB_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/bakery?retryWrites=true&w=majority
PORT=3000
```

**Install and seed database:**
```bash
npm install
npm start          # Terminal 1 - Keep running

# In new terminal:
node seed.js       # Terminal 2
```

✅ Open http://localhost:3000/api/health - should see `{"status":"Backend is running!"}`

---

## 3. Run Frontend

```bash
# Terminal 3
cd /Users/KumarPuppala/workplace/bakery_website-angular-main
npm start
```

✅ Open http://localhost:4200 → Click Menu → See bakery items!

---

## 📝 Environment Configuration

### Development (frontend)
- Already configured at: `/src/environments/environment.ts`
- Points to: `http://localhost:3000/api` ✅

### Production (frontend)
- File: `/src/environments/environment.prod.ts`
- **Update with your production API URL when deploying**

---

## 🔧 Troubleshooting

| Issue | Solution |
|-------|----------|
| "Cannot connect to MongoDB" | Check .env file, verify password URL-encoding, confirm IP whitelist |
| "Menu shows unavailable" | Backend not running? Try `npm start` in backend folder |
| "Port 3000 in use" | Change PORT in .env or kill the process: `lsof -i :3000; kill -9 <PID>` |
| "Menu items not showing" | Run `node seed.js` to populate database |

---

📖 For detailed setup: See `SETUP_GUIDE.md`
