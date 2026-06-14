# System Design Diagram — สถาปัตยกรรมระบบ

> แสดงว่า **ทั้งระบบทำงานร่วมกันอย่างไร** ตั้งแต่ User จนถึง Database

---

## 🏗️ สถาปัตยกรรมโดยรวม (High-Level Architecture)

```
                         🌐 อินเทอร์เน็ต
                              │
              ┌───────────────┴───────────────┐
              │                               │
         ┌────▼────┐                    ┌─────▼──────┐
         │ 手机/PC  │                    │  Admin     │
         │ Browser │                    │  Dashboard │
         └────┬────┘                    └─────┬──────┘
              │                               │
              └───────────────┬───────────────┘
                              │
                    ┌─────────▼─────────┐
                    │    Vercel (CDN)   │
                    │  (Frontend React) │
                    │  juicyhealthy...  │
                    └─────────┬─────────┘
                              │  API calls
                              │  (credentials: include)
                              ▼
                    ┌──────────────────┐
                    │   Render.com     │
                    │  (Backend Node)  │
                    │  Express 5       │
                    │  REST API        │
                    └────────┬─────────┘
                             │
                             ▼
                    ┌──────────────────┐
                    │   MongoDB Atlas  │
                    │  (Database)      │
                    │  Cloud           │
                    └──────────────────┘
```

---

## 📐 แผนภาพ Layer ของ Backend

```
                        REQUEST (HTTP)
                             │
                             ▼
 ┌─────────────────────────────────────────────────────────────────────┐
 │                    1. MIDDLEWARE LAYER                              │
 │  ┌────────┐  ┌────────┐  ┌──────────┐  ┌────────┐  ┌────────────┐ │
 │  │ helmet │  │  cors  │  │express.  │  │cookie  │  │ rateLimit  │ │
 │  │(security│  │(CORS) │  │ json()   │  │Parser()│  │(500/15min) │ │
 │  └────────┘  └────────┘  └──────────┘  └────────┘  └────────────┘ │
 └─────────────────────────────────────────────────────────────────────┘
                             │
                             ▼
 ┌─────────────────────────────────────────────────────────────────────┐
 │                    2. ROUTER LAYER                                  │
 │  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐          │
 │  │ /api/    │  │ /api/    │  │ /api/    │  │ /api/    │          │
 │  │ users    │  │ products │  │ carts    │  │ orders   │          │
 │  └────┬─────┘  └────┬─────┘  └────┬─────┘  └────┬─────┘          │
 │       │             │             │             │                 │
 │  ┌────▼─────┐  ┌────▼─────┐  ┌────▼─────┐  ┌────▼─────┐          │
 │  │ /api/    │  │ /api/    │  │ /api/    │  │ /api/    │          │
 │  │ categories│  │ admin   │  │ payment  │  │ ...      │          │
 │  └──────────┘  └──────────┘  └──────────┘  └──────────┘          │
 └─────────────────────────────────────────────────────────────────────┘
                             │
                             ▼
 ┌─────────────────────────────────────────────────────────────────────┐
 │                    3. AUTH MIDDLEWARE (Route-Level)                 │
 │                                                                     │
 │     ┌───────────┐            ┌──────────────┐                      │
 │     │ authUser  │            │  adminOnly   │                      │
 │     │ (ตรวจ     │            │  (เช็ค role  │                      │
 │     │  JWT)     │            │  = admin)    │                      │
 │     └─────┬─────┘            └──────┬───────┘                      │
 │           │                         │                              │
 │           └─────────────┬───────────┘                              │
 │                         ▼                                          │
 │              route handler ต่อไป                                   │
 └─────────────────────────────────────────────────────────────────────┘
                             │
                             ▼
 ┌─────────────────────────────────────────────────────────────────────┐
 │                    4. CONTROLLER LAYER                              │
 │                                                                     │
 │  ┌─────────────┐  ┌──────────────┐  ┌─────────────┐               │
 │  │ user.       │  │ product.     │  │ cart.       │               │
 │  │ controller  │  │ controller   │  │ controller  │               │
 │  └──────┬──────┘  └──────┬───────┘  └──────┬──────┘               │
 │         │                │                  │                      │
 │    ┌────▼──────┐   ┌────▼───────┐    ┌─────▼──────┐               │
 │    │ order.    │   │ admin.     │    │ category.  │               │
 │    │ controller│   │ controller │    │ controller │               │
 │    └──────┬────┘   └────────────┘    └────────────┘               │
 └───────────┼────────────────────────────────────────────────────────┘
             │
             ▼
 ┌─────────────────────────────────────────────────────────────────────┐
 │                    5. MODEL LAYER (Mongoose)                        │
 │                                                                     │
 │  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐          │
 │  │ User     │  │ Product  │  │ Cart     │  │ Order    │          │
 │  │ Model    │  │ Model    │  │ Model    │  │ Model    │          │
 │  └────┬─────┘  └────┬─────┘  └────┬─────┘  └────┬─────┘          │
 │       │             │             │             │                 │
 │  ┌────▼─────┐  ┌────▼─────┐  ┌────▼─────┐  ┌────▼─────┐          │
 │  │ Category │  │ ...      │  │          │  │          │          │
 │  │ Model    │  │          │  │          │  │          │          │
 │  └──────────┘  └──────────┘  └──────────┘  └──────────┘          │
 └─────────────────────────────────────────────────────────────────────┘
                             │
                             ▼
 ┌─────────────────────────────────────────────────────────────────────┐
 │                    6. DATABASE (MongoDB Atlas)                      │
 │                                                                     │
 │  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐          │
 │  │ users    │  │ products │  │ carts    │  │ orders   │          │
 │  │ coll.    │  │ coll.    │  │ coll.    │  │ coll.    │          │
 │  └──────────┘  └──────────┘  └──────────┘  └──────────┘          │
 │  ┌──────────┐                                                      │
 │  │categories│                                                      │
 │  │ coll.    │                                                      │
 │  └──────────┘                                                      │
 └─────────────────────────────────────────────────────────────────────┘
                             │
                             ▼
                         RESPONSE (JSON)
```

---

## 🔄 Request-Response Flow ตัวอย่าง

### GET /api/products (ดูสินค้าทั้งหมด)

```
Browser (Frontend)
    │
    │  GET https://backend.onrender.com/api/products
    │  (ไม่มี Cookie — ไม่ต้องล็อกอิน)
    ▼
Vercel (ถ้าใช้ Rewrite) → Forward ไป Render
    │
    ▼
Render (Express Server)
    │
    │  1. helmet() → ใส่ security headers
    │  2. cors() → เช็คว่า origin อนุญาตไหม
    │  3. express.json() → parse body
    │  4. cookieParser() → parse cookie (ถ้ามี)
    │  5. rateLimit → เช็ค request count
    │
    ▼
Router: /api/products → product.routes.js
    │
    │  Route: GET / → getProducts (ไม่ต้อง auth)
    │
    ▼
Controller: product.controller.js → getProducts()
    │
    │  1. อ่าน query params (page, limit, categoryId)
    │  2. สร้าง filter object
    │  3. เรียก Product Model
    │
    ▼
Model: Product.find(filter).populate("categoryId")
    │
    │  Mongoose → แปลงเป็น MongoDB Query
    │
    ▼
MongoDB Atlas
    │
    │  db.products.find({...}) → ได้ documents
    │
    ▼
Controller ส่ง Response
    │
    │  res.json({
    │    data: [...products],
    │    pagination: { page, totalPages, totalProducts }
    │  })
    │
    ▼
Browser ได้ JSON → React render UI
```

### POST /api/users/login (ล็อกอิน)

```
Frontend ส่ง: { email: "...", password: "..." }
    │
    ▼
Router → user.controller → login()
    │
    │  1. หา user จาก email ใน DB
    │  2. ถ้าไม่เจอ → return 401
    │  3. เปรียบเทียบ password (bcrypt.compare)
    │  4. ถ้าไม่ตรง → return 401
    │  5. สร้าง JWT Token (sign ด้วย JWT_SECRET)
    │  6. ตั้ง Cookie:
    │     res.cookie("accessToken", jwt, {
    │       httpOnly: true,
    │       secure: true/false,
    │       sameSite: "none"/"lax"
    │     })
    │  7. ส่ง Response: { message: "Login success" }
    │
    ▼
Browser ได้ Cookie → เก็บไว้
    │
    │  เรียก API ครั้งต่อไป:
    │  Cookie: accessToken=xxxx  → backend รู้ว่าเป็นใคร
    ▼
```

---

## 🧱 Frontend Architecture (React Component Tree)

```
index.html
  └── <div id="root">
        └── App.jsx (BrowserRouter + AuthProvider + CartProvider)
              │
              ├── NavBar (Sticky Top Bar)
              │     ├── Logo + Navigation Links
              │     ├── Search Bar
              │     ├── Cart Icon (Badge)
              │     └── User Menu (Login/Profile Dropdown)
              │
              ├── <Routes>
              │     ├── "/"              → DHomeScreen
              │     ├── "/catalog"       → DCatalogScreen
              │     │                      └── ProductCard[] + Pagination
              │     ├── "/product/:id"   → DProductDetailScreen
              │     ├── "/login"         → DLoginScreen (GuestRoute)
              │     ├── "/register"      → DRegisterScreen (GuestRoute)
              │     ├── "/cart"          → DCartCheckoutScreen (PrivateRoute)
              │     ├── "/payment"       → DPaymentScreen (PrivateRoute)
              │     ├── "/payment-success"→ DPaymentSuccessScreen
              │     ├── "/tracking"      → DTrackingScreen (PrivateRoute)
              │     ├── "/profile"       → DProfileScreen (PrivateRoute)
              │     ├── "/bmi"           → DBmiScreen
              │     ├── "/admin"         → AdminLayout (AdminRoute)
              │     │                      ├── AdminDashboard
              │     │                      ├── AdminProducts
              │     │                      ├── AdminOrders
              │     │                      └── AdminCustomers
              │     └── "/etc1-4"        → DEtc[1-4]Screen
              │
              └── DFooter (Footer)
```

---

## 🔐 Security Layer Diagram

```
                    REQUEST
                       │
                       ▼
              ┌─────────────────┐
              │    helmet()     │  ← ป้องกัน HTTP headers อันตราย
              │  X-Frame-Options│    (XSS, clickjacking, MIME sniffing)
              │  CSP, HSTS etc │
              └─────────────────┘
                       │
                       ▼
              ┌─────────────────┐
              │  cors()         │  ← อนุญาตเฉพาะโดเมนที่กำหนด
              │  credentials    │    (ไม่งั้น hacker จะเรียก API จาก 
              │  :true          │     เว็บอื่นไม่ได้)
              └─────────────────┘
                       │
                       ▼
              ┌─────────────────┐
              │ cookieParser()  │  ← อ่าน Cookie + verify
              │ + secret        │    (ป้องกัน cookie ปลอม)
              └─────────────────┘
                       │
                       ▼
              ┌─────────────────┐
              │ rateLimit()     │  ← ป้องกัน DDoS / Brute Force
              │ 500 req/15 min  │    (เดารหัสผ่านทีละหลายพันครั้ง)
              └─────────────────┘
                       │
                       ▼
              ┌─────────────────┐
              │ authUser        │  ← เช็คว่ามี JWT Token ไหม
              │ (middleware)    │    (verify signature + expiry)
              └─────────────────┘
                       │
                       ▼
              ┌─────────────────┐
              │ adminOnly       │  ← เช็ค role == "admin"
              │ (middleware)    │    (user ธรรมดาเข้า admin ไม่ได้)
              └─────────────────┘
                       │
                       ▼
              ┌─────────────────┐
              │ Controller      │  ← ตรวจสอบ ownership เช่น
              │                 │    "user id ใน token ตรงกับ
              │                 │     params ไหม"
              └─────────────────┘
                       │
                       ▼
              ┌─────────────────┐
              │  Mongoose       │  ← MongoDB injection protection
              │  (parameterized)│    (sanitize input)
              └─────────────────┘
```

---

## ☁️ Deployment Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                         🚀 PRODUCTION                               │
│                                                                     │
│  ┌──────────────┐          ┌──────────────┐   ┌──────────────────┐ │
│  │  Vercel      │          │  Render      │   │  MongoDB Atlas   │ │
│  │  (Frontend)  │◄────────►│  (Backend)   │◄──│  (Database)      │ │
│  │              │  REST    │              │   │                  │ │
│  │  domain:     │  API     │  domain:     │   │  connection:     │ │
│  │  juicy-      │          │  group5-     │   │  mongodb+srv://  │ │
│  │  healthy.    │          │  ecommerce-  │   │  ...mongodb.net  │ │
│  │  vercel.app  │          │  onrender.com│   │                  │ │
│  └──────┬───────┘          └──────┬───────┘   └──────────────────┘ │
│         │                         │                                │
│         │  Vercel Rewrite:        │  Environment Variables:        │
│         │  /api/* → Render URL    │  MONGODB_URI, JWT_SECRET,     │
│         │  /* → index.html        │  NODE_ENV, PORT, CORS (configured in cors.config.js)  │
│         │                         │                                │
└─────────────────────────────────────────────────────────────────────┘
```

---

## ⚙️ Tech Stack Summary

| Layer | เทคโนโลยี | เวอร์ชัน |
|-------|----------|---------|
| Frontend Framework | React | 19.x |
| Frontend Bundler | Vite | 8.x |
| Frontend Hosting | Vercel | — |
| Backend Runtime | Node.js | 18+ |
| Backend Framework | Express | 5.x |
| Backend Hosting | Render | — |
| Database | MongoDB (Atlas) | — |
| ODM | Mongoose | 9.x |
| Auth | JWT + Cookie | — |
| Password Hashing | bcrypt | — |
| Security | helmet + CORS | — |
| Rate Limiting | express-rate-limit | — |
| CSS Framework | Tailwind CSS | 4.x |
| UI Library | Radix UI / shadcn/ui | — |
