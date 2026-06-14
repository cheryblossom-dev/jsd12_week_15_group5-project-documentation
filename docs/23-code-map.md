---
title: '🗺️ แต่ละไฟล์คืออะไร?'
description: 'แผนผังโครงสร้างโปรเจกต์ — รู้ว่ามีไฟล์อะไรบ้าง แต่ละไฟล์ทำหน้าที่อะไร'
---

## 1. โครงสร้างโปรเจกต์ (Tree View)

```
backend/
├── src/
│   ├── server.js              # จุดเริ่มต้นของ server
│   ├── config/
│   │   ├── mongoDB.js          # เชื่อมต่อ MongoDB
│   │   └── cors.config.js      # ตั้งค่า CORS
│   ├── middleware/
│   │   ├── authUser.js         # ตรวจ token
│   │   ├── rateLimiter.js      # จำกัด request
│   │   └── error.middleware.js # จัดการ error
│   ├── routes/
│   │   ├── index.js            # รวม routes ทั้งหมด
│   │   ├── user.routes.js      # เส้นทาง user
│   │   ├── products.routes.js  # เส้นทางสินค้า
│   │   ├── categories.routes.js# เส้นทางหมวดหมู่
│   │   ├── cart.routes.js      # เส้นทางตะกร้า
│   │   ├── order.routes.js     # เส้นทางออเดอร์
│   │   └── admin.routes.js     # เส้นทาง admin
│   ├── modules/
│   │   ├── user/
│   │   │   ├── user.model.js   # โครงสร้าง user
│   │   │   ├── address.model.js# โครงสร้างที่อยู่
│   │   │   └── user.controller.js # ฟังก์ชัน user
│   │   ├── products/
│   │   │   ├── product.model.js# โครงสร้างสินค้า
│   │   │   └── product.controller.js # ฟังก์ชันสินค้า
│   │   ├── categories/
│   │   │   ├── category.model.js # โครงสร้างหมวดหมู่
│   │   │   └── categories.controller.js # ฟังก์ชันหมวดหมู่
│   │   ├── carts/
│   │   │   ├── cart.model.js   # โครงสร้างตะกร้า
│   │   │   └── cart.controller.js # ฟังก์ชันตะกร้า
│   │   ├── order/
│   │   │   ├── order.model.js  # โครงสร้างออเดอร์
│   │   │   ├── orderItem.model.js # โครงสร้าง items ในออเดอร์
│   │   │   └── order.controller.js # ฟังก์ชันออเดอร์
│   │   └── admin/
│   │       └── admin.controller.js # ฟังก์ชัน admin
│   └── utils/
│       └── stock.utils.js      # เช็ค stock ข้าม cart
├── seed-users-mockdata.js      # เตรียมข้อมูลทดสอบ
├── .env                         # ตัวแปรสภาพแวดล้อม
├── package.json                 # รายการ dependencies
└── vercel.json                  # Deploy docs
```

## 2. แต่ละไฟล์ทำอะไร?

### `src/server.js`
- **หน้าที่**: จุดเริ่มต้นของ backend server
- **อุปมา**: เหมือนประตูหน้าร้าน — ทุก request ต้องเข้ามาทางนี้ก่อน
- **สิ่งที่ทำ**: ตั้งค่า middleware (trust proxy, helmet, cors, express.json, cookieParser, rateLimiter) → เชื่อมต่อ MongoDB → เปิด port 3000
- **Code ที่น่าสนใจ**:
```js
app.use(helmet());              // ใส่เกราะป้องกัน
app.use(cors(corsOptions));     // เปิดให้ frontend เรียกใช้ได้
app.use(limiter);               // จำกัด request
app.use("/api", apiRoutes);     // routes ทั้งหมด
app.use(errorHandler);          // ดัก error
```

### `src/config/mongoDB.js`
- **หน้าที่**: เชื่อมต่อ MongoDB
- **อุปมา**: เหมือนเสียบปลั๊กตู้เย็น — ถ้าไม่ได้เชื่อมต่อ ข้อมูลก็เข้า/ออกไม่ได้
- **Database**: `group5_ecommerce`

### `src/config/cors.config.js`
- **หน้าที่**: กำหนดว่า domain ไหนเรียก API ได้บ้าง
- **อุปมา**: เหมือนรายชื่อคนที่เข้าบ้านได้
- **Origins**: localhost:5173-5175, `https://group5-ecommerce-frontend-sprint2.vercel.app`, `https://group5-ecommerce-sprint2.vercel.app`

### `src/middleware/authUser.js`
- **หน้าที่**: ตรวจสอบ token ใน cookie ว่าผู้ใช้ล็อกอินหรือยัง
- **อุปมา**: ด่านตรวจบัตร — ต้องมีบัตรผ่าน (token) ถึงจะผ่านได้
- **Error**: `"No token found, access denied!"` (401), `"Session expire or invalid token!"` (401)
- **adminOnly**: `"Admin access required!"` (403)

### `src/middleware/rateLimiter.js`
- **หน้าที่**: จำกัดจำนวน request
- **อุปมา**: เหมือนร้านจำกัดลูกค้าไม่ให้เข้ามาพร้อมกันเกิน 500 คน ใน 15 นาที

### `src/middleware/error.middleware.js`
- **หน้าที่**: จับ error ทุกอย่างที่เกิดขึ้นในระบบ
- **อุปมา**: เหมือนถังขยะกลาง — ทุก error มาตกที่นี้
- **Error ที่จัดการ**: CastError (ID format ผิด), ValidationError (ข้อมูลไม่ครบ), Duplicate key (code 11000 — ซ้ำ)

### Route files (ทุกไฟล์ใน `src/routes/`)
- **หน้าที่**: บอกว่า request ที่เข้ามา ต้องส่งไปให้ controller ไหน
- **อุปมา**: ป้ายบอกทาง — request มาถึงแล้วบอกว่าต้องไปต่อทางไหน
- **ตัวอย่าง** (`user.routes.js`):
```js
router.post("/login", userLogin);      // POST /api/users/login → userLogin
router.get("/profile", authUser, authenUser);  // ต้องผ่าน authUser ก่อน
```

### Controller files (ทุกไฟล์ใน `src/modules/*/`)
- **หน้าที่**: ฟังก์ชันที่ทำงานจริง — รับ request, ประมวลผล, ตอบกลับ
- **อุปมา**: พ่อครัว — รับออเดอร์ (request) → ทำอาหาร (business logic) → เสิร์ฟ (response)
- **แต่ละ controller มีกี่ฟังก์ชัน?**
  - user: 14 (getUsers, getUser, createUser, updateUser, deleteUser, userLogin, authenUser, updateMyProfile, changeMyPassword, userLogout, getUserAddresses, addUserAddress, updateUserAddress, deleteUserAddress)
  - product: 5 (getProducts, getProduct, createProduct, updateProduct, deleteProduct)
  - category: 5 (getCategories, getCategory, createCategory, updateCategory, deleteCategory)
  - cart: 6 (addToCart, updateCartQuantity, getCart, clearCart, editCartItem, removeCartItem)
  - order: 5 (createOrder, getMyOrders, getAllOrders, getOrder, updateOrder)
  - admin: 3 (getAdminStats, getAdminOrders, getAdminProducts)

### Model files (ทุกไฟล์ใน `src/modules/*/*.model.js`)
- **หน้าที่**: กำหนดโครงสร้างข้อมูลใน MongoDB
- **อุปมา**: แม่พิมพ์ — กำหนดว่าข้อมูลต้องมีหน้าตายังไง
- **Key fields**:
  - User: username, email, password (min 8 chars, hashed via bcrypt pre-save hook), tel, role (user/admin), address[]
  - Product: productname (unique), price, categoryId (ref Category), quantity (default 1), isActive (default true)
  - Cart: userId (unique), items[{ productId, quantity, price, name }], TTL index 86400s (24 ชม.)
  - Order: userId, items[] (subdocument orderItemSchema), deliveryAddress (embedded addressSchema), subtotal, shippingFee (default 30), total, paymentMethod (enum: Cash on Delivery/Bank transfer), status (enum: Pending/Paid/Canceled, default Pending)

### `src/utils/stock.utils.js`
- **หน้าที่**: คำนวณ stock ที่เหลือจริง โดยหักสินค้าที่อยู่ใน cart ของคนอื่น + pending orders
- **อุปมา**: เหมือนระบบจอง — สินค้าที่คนอื่นใส่ในตะกร้ายังไม่ตัด stock จริง แต่ก็ขายให้คนอื่นไม่ได้
- **ฟังก์ชัน**: `getGlobalUnitsReserved(productId)` — aggregate cart items + pending orders

### `seed-users-mockdata.js`
- **หน้าที่**: เตรียมข้อมูลผู้ใช้ทดสอบ 10 คน
- **คำสั่ง**: `npm run userseed`
- **Admin**: admin@admin.com / admin12345
- **User**: john@example.com / password123 (user ทุกคน password123)

## 3. request 1 รอบเดินผ่านไฟล์อะไรบ้าง?

**ตัวอย่าง: User login**
```
1. Browser ส่ง POST /api/users/login
2. server.js รับ request
3. helmet → cors → express.json → cookieParser → limiter
4. routes/index.js → user.routes.js
5. พบ route: router.post("/login", userLogin)
6. user.controller.js → userLogin()
7. User.findOne({ email }).select("+password") → MongoDB
8. bcrypt.compare(password, hash)
9. jwt.sign({ userId, role }, JWT_SECRET, { expiresIn: "1h" })
10. res.cookie("accessToken", token, { httpOnly, secure, sameSite, path, maxAge })
11. Response: "Login success." + user data
```

**ตัวอย่าง: Add to cart**
```
1. Frontend ส่ง POST /api/carts { productId, quantity }
2. server.js → middleware → routes
3. cart.routes.js → router.post("/", authUser, addToCart)
4. authUser middleware → อ่าน cookie "accessToken" → jwt.verify → set req.user
5. cart.controller.js → addToCart()
6. ตรวจ productId, quantity → ตรวจ product exists + isActive → ตรวจ stock
7. getGlobalUnitsReserved(productId) → aggregate carts + pending orders
8. Cart.findOneAndUpdate หรือ save
9. Response: "Item added to cart successfully!"
```

**ตัวอย่าง: Checkout**
```
1. Frontend ส่ง POST /api/orders/checkout { addressId?, paymentMethod }
2. server.js → routes → order.routes.js → router.post("/checkout", authUser, createOrder)
3. order.controller.js → createOrder()
4. ตรวจ paymentMethod, user, address
5. ดึง Cart → populate("items.productId")
6. วนลูป items → เช็ค stock ทีละตัว (getGlobalUnitsReserved)
7. คำนวณ subtotal, shippingFee = 30, total
8. สร้าง Order document → ลบ Cart
9. Response: "Order created successfully!" + order data
```

## 4. Frontend ฝั่งนึง, Backend อีกฝั่ง — เชื่อมกันยังไง?

Frontend source code:
- `src/utils/api.js`: BASE_URL = `http://localhost:3000/api`, credentials: "include"
- `src/services/*.js`: แต่ละ service เรียก fetchApi กับ endpoint ต่างๆ
- `src/context/AuthContext.jsx`: จัดการ state user ทั่วทั้งแอป
- `src/context/CartContext.jsx`: จัดการ state cart

**ASCII Diagram ความสัมพันธ์ frontend-backend:**
```
Frontend                          Backend
─────────                         ────────
auth.js ──POST /users/login──→    server.js → routes → user.controller
                                  ├─ login → JWT → cookie "accessToken"
                                  └─ response ←←←←←←←←←←←←←←←←←
         ←──Set-Cookie + JSON───

product.js ──GET /products──→    routes → product.controller → MongoDB
         ←──JSON [{...},...]───

cart.js ──POST /carts──→      routes → authUser → cart.controller → MongoDB
         ←──JSON {items}───

order.js ──POST /orders/checkout──→  routes → authUser → order.controller → MongoDB
         ←──JSON {order}───
```
