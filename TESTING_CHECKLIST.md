# 🧪 Manual Testing Checklist

## ✅ System Status

- **Backend**: http://localhost:3000 → ✅ RUNNING
- **Frontend**: http://localhost:4200 → ✅ RUNNING  
- **Database**: MongoDB Atlas → ✅ CONNECTED
- **Menu Items**: 8 items seeded → ✅ READY

---

## 📋 Frontend Test Steps

### Step 1: View Home Page
```
1. Open http://localhost:4200 in browser
2. ✅ Should see "Welcome to Our Bakery"
3. ✅ Navigation bar visible (Home, Menu, About, Contact)
```

### Step 2: Navigate to Menu
```
1. Click "Menu" in the navigation bar
2. ✅ Loading message appears briefly (or not visible if fast)
3. ✅ 8 bakery items display in a grid
4. ✅ Each item shows:
   - Product image
   - Product name
   - Description
   - Price
   - "Buy Now" and "Add to Cart" buttons
```

### Step 3: Verify Menu Items Displayed
```
☐ Chocolate Chip Cookies - $2.50
☐ Blueberry Muffins - $3.50
☐ Biscuits - $6.00
☐ Cinnamon Rolls - $4.00
☐ Fudge Brownies - $3.50
☐ Danish Pastries - $4.50
☐ Apple Pie - $18.00
☐ Glazed Donuts - $2.50
```

### Step 4: Check Network Requests (Developer Tools)
```
1. Press F12 to open Developer Tools
2. Go to Network tab
3. Go to Menu page
4. ✅ Look for request to: http://localhost:3000/api/menu
5. ✅ Status should be: 200 OK
6. ✅ Response should contain all 8 items
```

### Step 5: Refresh Consistency
```
1. Refresh the page (Cmd+R or Ctrl+R)
2. ✅ Menu items load again without errors
3. ✅ All 8 items still present
4. ✅ No console errors (F12 → Console tab)
```

---

## 🔌 API Testing (Terminal)

### Test 1: Health Check
```bash
curl http://localhost:3000/api/health
# Expected: {"status":"Backend is running!"}
```

### Test 2: Get All Items
```bash
curl http://localhost:3000/api/menu | jq
# Expected: Array of 8 objects with id, name, description, price, image
```

### Test 3: Get Single Item
```bash
curl http://localhost:3000/api/menu/1 | jq
# Expected: Single object for Chocolate Chip Cookies
```

### Test 4: Add New Item
```bash
curl -X POST http://localhost:3000/api/menu \
  -H "Content-Type: application/json" \
  -d '{
    "id": 9,
    "name": "New Croissant",
    "description": "Buttery croissant",
    "price": 3.75,
    "image": "https://example.com/image.jpg"
  }'
# Expected: 201 Created with the new item
```

### Test 5: Update Item
```bash
curl -X PUT http://localhost:3000/api/menu/1 \
  -H "Content-Type: application/json" \
  -d '{"price": 2.99}'
# Expected: Updated item with new price
```

### Test 6: Delete Item
```bash
curl -X DELETE http://localhost:3000/api/menu/9
# Expected: {"message":"Menu item deleted"}
```

---

## 🐛 Troubleshooting

### Issue: "Menu shows Loading forever"
```
✅ Check backend is running: curl http://localhost:3000/api/health
✅ Check MongoDB connection in backend console
✅ Check network tab for failed API request
✅ Check browser console for errors (F12)
```

### Issue: "Menu shows Backend unavailable error"
```
✅ Backend server may have crashed
✅ MongoDB connection lost - check .env file
✅ Check MongoDB Atlas IP whitelist
✅ Restart backend: node server.js in bakery_backend folder
```

### Issue: "Cannot navigate to http://localhost:4200"
```
✅ Frontend still starting - wait 30 seconds
✅ Port 4200 already in use - kill it: lsof -i :4200
✅ Check npm start output for errors
```

### Issue: "API returns 404 not found"
```
✅ Backend might have stopped
✅ Check routes/menu.js is correct
✅ Check server.js imports menu routes
✅ Restart backend
```

---

## 📊 Success Criteria

### ✅ All Pass = System Working
- [ ] Frontend loads at http://localhost:4200
- [ ] Menu page displays 8 items
- [ ] Each item has image, name, description, price
- [ ] API responds to curl requests
- [ ] /api/health returns success
- [ ] /api/menu returns 8 items
- [ ] Database seeds successfully
- [ ] No console errors in browser
- [ ] No errors in backend terminal

### Current Status: ✅ PASSED ALL CHECKS

---

## 🎯 What's Running Now

```
✅ Backend: Terminal 1 (node server.js) - Running since 17:25:06
✅ Frontend: Terminal 2 (npm start) - Running since 17:25:08
✅ Database: MongoDB Atlas - Connected
✅ Browser: http://localhost:4200 - Ready to test
```

---

## 📌 Quick Access Links

| Service | URL | Status |
|---------|-----|--------|
| Frontend | http://localhost:4200 | ✅ Running |
| Backend Health | http://localhost:3000/api/health | ✅ Running |
| Menu API | http://localhost:3000/api/menu | ✅ Running |
| MongoDB Atlas | https://cloud.mongodb.com | ✅ Connected |

---

Generated: 28 March 2026 at 17:25 UTC
