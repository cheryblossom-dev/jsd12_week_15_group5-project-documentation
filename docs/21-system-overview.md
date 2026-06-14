---
title: '🌐 ระบบนี้ทำงานยังไง?'
description: 'ภาพรวมการทำงานของระบบ Frontend + Backend + Database แบบ End-to-End'
---

# 🌐 ระบบนี้ทำงานยังไง?

> สำหรับคนที่ **ไม่เคยเขียน backend มาก่อน** — เราจะอธิบายตั้งแต่ "เวลาเรากดปุ่มบนเว็บ" จนถึง "ข้อมูลไปเก็บที่ไหน" ครบทุกขั้นตอน

---

## 1. ภาพรวม — 3 ชั้นของระบบ

ระบบของเรามี 3 ชั้น ที่ทำงานต่อกันเป็นลูกโซ่:

```
┌─────────────────────────────────────────────────────────────────────┐
│                                                                     │
│   🖥️  FRONTEND (React + Vite)                                       │
│                                                                     │
│   หน้าร้านอาหาร — ลูกค้าเห็น เมนู สั่งอาหาร ได้                       │
│   ไฟล์: src/utils/api.js, src/services/*                            │
│                                                                     │
└───────────────────┬──────────────────────────────▲──────────────────┘
                    │                              │
              ออกใบสั่ง (Request)            เสิร์ฟอาหาร (Response)
              "ขอรายการสินค้าหน่อย"          JSON พร้อมข้อมูล
                    │                              │
┌───────────────────▼──────────────────────────────┴──────────────────┐
│                                                                     │
│   🔧 BACKEND (Express + Node.js)                                    │
│                                                                     │
│   ครัว — พ่อครัวรับใบสั่ง ลงมือทำ สั่งของ FROM ตู้เย็น                 │
│   ไฟล์: src/server.js, src/modules/*, src/middleware/*              │
│                                                                     │
└───────────────────┬──────────────────────────────▲──────────────────┘
                    │                              │
              หยิบของจากตู้เย็น                เอาของมาให้
              "find products"                 documents
                    │                              │
┌───────────────────▼──────────────────────────────┴──────────────────┐
│                                                                     │
│   🗄️  DATABASE (MongoDB)                                            │
│                                                                     │
│   ตู้เย็น — เก็บวัตถุดิบ แบ่งเป็นช่องๆ                               │
│   collection: group5_ecommerce                                      │
│   ตาราง: users, products, categories, carts, orders                 │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

**ขั้นตอนแบบง่ายที่สุด:**

1. User เปิดเว็บ (Frontend)
2. User กด "ดูสินค้าทั้งหมด"
3. Frontend ส่ง Request ไป Backend
4. Backend รับ request → ไปค้นหาใน Database
5. Database คืนข้อมูลมา
6. Backend จัดข้อมูล → ส่ง Response กลับ
7. Frontend แสดงผลให้ user เห็น

---

**อ้างอิงจากโค้ดจริง:**

| ส่วน | ไฟล์ | ทำหน้าที่ |
|------|------|----------|
| Frontend | `src/utils/api.js` → `fetchApi()` | ส่ง request ไป `http://localhost:3000/api` หรือ production URL |
| Backend | `src/server.js` | Express server ที่ port 3000 |
| Database | `src/config/mongoDB.js` | MongoDB collection `group5_ecommerce` |

---

## 2. Frontend ขอข้อมูลยังไง?

เวลา user กดปุ่มบนเว็บ เบื้องหลังเกิดอะไรขึ้น?

```
┌─────────────────────────────────────────────────────────────────────┐
│                                                                     │
│  User กดปุ่ม "ดูสินค้า"                                              │
│         │                                                           │
│         ▼                                                           │
│  React Component (หน้า UI)                                          │
│         │                                                           │
│         ▼                                                           │
│  Service function (src/services/product.js)                         │
│  เรียก: getProducts()                                               │
│         │                                                           │
│         ▼                                                           │
│  fetchApi() (src/utils/api.js)                                      │
│         │                                                           │
│         ▼                                                           │
│  ส่ง HTTP Request ไปที่:                                            │
│  http://localhost:3000/api/products                                 │
│                                                                     │
│  พร้อมกับ cookie (accessToken) ที่แนบไปด้วย                          │
│  credentials: "include"                                             │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

**คำอธิบายแบบบ้านๆ:**

- `getProducts()` = ฟังก์ชันที่บอกว่า "ไปขอรายการสินค้าหน่อย"
- `fetchApi()` = คนส่งของ ที่คอยส่ง request ไป backend
- `credentials: "include"` = "เอาบัตรประจำตัว (cookie) แนบไปด้วยนะ"

เวลาเรียก API แต่ละครั้ง Frontend จะส่ง cookie `accessToken` ไปให้ Backend ด้วย (ถ้ามี) เพื่อบอกว่า "ฉันคือใคร"

---

**อ้างอิงจากโค้ดจริง:**
- `src/services/product.js` → `getProducts()`
- `src/utils/api.js` → `fetchApi()` มี `credentials: "include"`

---

## 3. Backend จัดการ request ยังไง?

เมื่อ request มาถึง backend มันผ่านอะไรบ้าง?

```
📩 Request มาแล้ว!
http://localhost:3000/api/products

        │
        ▼
┌────────────────────────────────────────────────────────────────┐
│  server.js — ประตูทางเข้า                                      │
│                                                                │
│  1️⃣  app.set('trust proxy', 1)  ← เชื่อ proxy ตัวแรก          │
│  2️⃣  helmet()                   ← ใส่เกราะป้องกัน              │
│  3️⃣  cors(corsOptions)          ← เปิดประตูให้ frontend        │
│  4️⃣  express.json()             ← แปลง JSON ที่ส่งมา           │
│  5️⃣  cookieParser()             ← อ่านคุกกี้                    │
│  6️⃣  limiter                    ← จำกัดไม่ให้เรียกถี่เกินไป     │
│                                                                │
└──────────────────────┬─────────────────────────────────────────┘
                       │
                       ▼
┌────────────────────────────────────────────────────────────────┐
│  Routes (src/routes/index.js)                                  │
│                                                                │
│  /api/products  →  ไปหา product routes                         │
│  /api/users     →  ไปหา user routes                            │
│  /api/carts     →  ไปหา cart routes                            │
│  /api/orders    →  ไปหา order routes                           │
│                                                                │
└──────────────────────┬─────────────────────────────────────────┘
                       │
                       ▼
┌────────────────────────────────────────────────────────────────┐
│  Middleware (ด่านตรวจ)                                         │
│                                                                │
│  authUser  →  ตรวจว่า login หรือยัง? (มี token ไหม)           │
│  adminOnly →  ตรวจว่าเป็น admin หรือเปล่า?                      │
│                                                                │
└──────────────────────┬─────────────────────────────────────────┘
                       │
                       ▼
┌────────────────────────────────────────────────────────────────┐
│  Controller (src/modules/product/product.controller.js)        │
│                                                                │
│  "OK, ถึงฉันแล้ว! ไปค้นสินค้าทั้งหมดใน DB ก่อน"                │
│                                                                │
└──────────────────────┬─────────────────────────────────────────┘
                       │
                       ▼
┌────────────────────────────────────────────────────────────────┐
│  Model (src/modules/product/product.model.js)                  │
│                                                                │
│  product.find({})  ← ภาษา MongoDB                              │
│                │                                               │
│                ▼                                               │
│        🗄️  Database MongoDB                                    │
│        "เจอแล้ว! สินค้า 20 รายการ"                             │
│                │                                               │
└──────────────────────┬─────────────────────────────────────────┘
                       │
                       ▼
📤 ส่ง Response กลับไป Frontend
{
  success: true,
  data: [ { productname: "เสื้อ", price: 199 }, ... ]
}
```

**คำอธิบายแบบบ้านๆ:**

Request ก็เหมือน **ลูกค้าที่เดินเข้าร้านอาหาร**:

| ขั้นตอน | เหมือน |
|---------|--------|
| `helmet()` | ใส่เกราะกันกระสุนให้ร้าน |
| `cors()` | เปิดประตูให้เฉพาะคน名单เข้าร้านได้ |
| `express.json()` | พนักงานแปลภาษาต่างประเทศ (JSON → JS) |
| `cookieParser()` | อ่านบัตรประชาชน (cookie) |
| `limiter` | จำกัดไม่ให้รุมกันเข้ามาพร้อมกันเกิน 500 คนใน 15 นาที |
| `authUser` | ด่านตรวจบัตรว่าล็อกอินหรือยัง |
| `adminOnly` | ด่านตรวจว่าเป็นพนักงานร้านหรือเปล่า |
| `errorHandler` | แผนกจัดการเรื่องร้องเรียน — ดัก error ที่เหลือทั้งหมด |

---

**อ้างอิงจากโค้ดจริง:**

| ไฟล์ | รายละเอียด |
|------|------------|
| `src/server.js` | ลำดับ middleware ทั้งหมด |
| `src/middleware/rateLimiter.js` | `max: 500` ครั้งต่อ 15 นาที |
| `src/config/cors.config.js` | ระบุ origins ที่อนุญาต |

---

## 4. Middleware แต่ละตัวคืออะไร?

Middleware = "ด่านตรวจ" ที่ request ทุกตัวต้องผ่านก่อนถึง controller

```
request (ลูกค้า)                                   controller (พ่อครัว)
    │                                                     ▲
    │   ┌──────┐  ┌──────┐  ┌──────┐  ┌──────┐          │
    ├──→│ ด่าน1 │→│ ด่าน2 │→│ ด่าน3 │→│ ด่าน4 │──────────┘
    │   └──────┘  └──────┘  └──────┘  └──────┘
    │   helmet    cors     json     cookieParser
    │
    │   ┌────────┐  ┌──────────┐  ┌──────────────┐
    ├──→│ limiter │→│ authUser │→│  adminOnly    │──→ ถึง controller
    │   └────────┘  └──────────┘  └──────────────┘
    │   500 ครั้ง     ตรวจ token    check role
    │   /15 นาที
    ▼
  ถูกปฏิเสธ (429/401/403)
```

**คำอธิบายทีละตัว:**

| Middleware | หน้าที่ | อุปมา |
|------------|--------|-------|
| `helmet()` | ตั้งค่า Header ความปลอดภัย ป้องกัน XSS, clickjacking | ใส่เกราะให้ร้านกันกระสุน |
| `cors()` | เปิดให้ Frontend domain อื่นเรียก API ได้ | เปิดประตูเฉพาะคนที่รู้จัก |
| `express.json()` | แปลง JSON body → JS object | ล่ามแปลภาษาต่างประเทศ |
| `cookieParser()` | อ่าน cookie จาก browser | อ่านกระเป๋าตังค์ลูกค้า |
| `limiter` | จำกัด 500 request/IP/15 นาที | จำกัดจำนวนลูกค้าต่อรอบ |
| `authUser` | ตรวจ JWT token ใน cookie | ด่านตรวจบัตรประชาชน |
| `adminOnly` | ตรวจว่า role = admin | ด่านตรวจว่าเป็นพนักงานหรือลูกค้า |
| `errorHandler` | จับ error ที่เหลือทั้งหมด | แผนกรับเรื่องร้องเรียน |

---

### `authUser` — ด่านตรวจบัตรประชาชน

```javascript
// src/middleware/authUser.js
const token = req.cookies.accessToken;  // อ่านบัตรจากกระเป๋า
jwt.verify(token, process.env.JWT_SECRET); // ตรวจบัตรปลอมหรือเปล่า?
req.user = { userId, role }; // ผ่าน! บันทึกข้อมูลคนนี้
next(); // ผ่านไปด่านต่อไป
```

- อ่าน `accessToken` จาก cookie
- ตรวจว่าเซ็นถูกต้องและไม่หมดอายุ
- เก็บ `userId` + `role` ไว้ใน `req.user`
- ถ้าไม่มี token → ตอบ 401 (Unauthorized)

### `adminOnly` — ด่านตรวจว่าเป็น admin

```javascript
// src/middleware/authUser.js (adminOnly)
if (req.user?.role !== "admin") {
  return res.status(403).json({ ... }); // "คุณไม่มีสิทธิ์!"
}
next(); // เป็น admin → ผ่าน
```

- ใช้คู่กับ `authUser` เสมอ (ต้องมาทีหลัง)
- 401 = ไม่ได้ล็อกอิน vs 403 = ล็อกอินแล้วแต่ไม่ใช่ admin

---

## 5. Route → Controller → Model คืออะไร?

3 อย่างนี้ทำงานเป็นลูกโซ่:

```
Route  ──→  Controller  ──→  Model
ป้ายบอกทาง    พนักงาน         แม่พิมพ์
```

### Route = ป้ายบอกทาง

```
/api/products     →  ไปหา productController
/api/users/login  →  ไปหา userController.login
/api/carts        →  ไปหา cartController
```

Route บอกว่า "ถ้า request มาที่ URL นี้ + method นี้ → ให้เรียกฟังก์ชันนี้"

```javascript
// src/routes/user.routes.js
router.post("/login", userController.login);       // POST /api/users/login
router.get("/profile", authUser, userController.getProfile); // ต้อง login ก่อน
router.get("/", authUser, adminOnly, userController.getAllUsers); // admin เท่านั้น
```

### Controller = พนักงานทำอาหาร

Controller คือฟังก์ชันที่ **ทำงานจริงๆ**:

- รับข้อมูลจาก request (`req.body`, `req.params`, `req.query`)
- เรียก Model ไปคุยกับ Database
- จัดการ response กลับ

```javascript
// src/modules/user/user.controller.js
export const login = async (req, res) => {
  const { email, password } = req.body;      // รับค่าที่ส่งมา
  const user = await User.findOne({ email }); // ค้นหา user ใน DB
  // ... ตรวจ password, สร้าง token, ส่งกลับ
};
```

### Model = แม่พิมพ์

Model คือโครงสร้างที่บอกว่าข้อมูลหน้าตาเป็นยังไง:

```javascript
// src/modules/user/user.model.js
const userSchema = new mongoose.Schema({
  username: { type: String, required: true },
  email:    { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role:     { type: String, default: "user" },
  // ...
});
```

เหมือน **แบบฟอร์มกรอกข้อมูล** — ถ้าส่งข้อมูลมาไม่ครบหรือผิดแบบ → Model จะเตะทิ้งทันที

### ภาพรวมทั้ง process:

```
                           ┌─────────────────────┐
  POST /api/users/login    │    user.routes.js    │
──────────────────────────→│                     │
                           │  router.post(       │
                           │    "/login",        │
                           │    userController   │
                           │    .login           │
                           │  )                  │
                           └────────┬────────────┘
                                    │
                                    ▼
                           ┌─────────────────────┐
                           │  user.controller.js │
                           │                     │
                           │  login(req, res) {  │
                           │    email = req.body │
                           │    password = ...   │
                           │    User.findOne()   │ ← เรียก Model
                           │  }                  │
                           └────────┬────────────┘
                                    │
                                    ▼
                           ┌─────────────────────┐
                           │   user.model.js     │
                           │                     │
                           │  userSchema = {     │
                           │    username,        │
                           │    email,           │
                           │    password,        │
                           │    role             │
                           │  }                  │
                           └────────┬────────────┘
                                    │
                                    ▼
                           ┌─────────────────────┐
                           │      MongoDB         │
                           │  collection: users   │
                           └─────────────────────┘
```

---

**อ้างอิงจากโค้ดจริง:**

| ส่วน | ไฟล์ |
|------|------|
| Route | `src/routes/user.routes.js` |
| Controller | `src/modules/user/user.controller.js` |
| Model | `src/modules/user/user.model.js` |

---

## 6. Cookie / JWT Token

### JWT คืออะไร?

JWT (JSON Web Token) = **บัตรผ่าน** ที่ Backend สร้างให้ตอนล็อกอิน

```
ตอน login:
┌──────────┐         ┌──────────┐         ┌──────────┐
│ Frontend │─POST──→│ Backend  │─verify─→│ MongoDB  │
│          │  email  │          │  user   │          │
│          │  +pass  │          │◄─found──│          │
│          │◄─cookie─│          │         │          │
│          │  JWT    │          │         │          │
└──────────┘         └──────────┘         └──────────┘
```

**JWT มีหน้าตาแบบนี้:**

```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.
eyJ1c2VySWQiOiI2NzA5YyIsInJvbGUiOiJ1c2VyIiwiaWF0IjoxNzA5LCJleHAiOjE4MDl9.
sTr9qZ2vX8k5aH1cM3wQ6pL9nR2tY4uB7dF0jK3lN6m
```

ถึงจะดูเหมือนข้อความมั่วๆ แต่ข้างในมีข้อมูลพวกนี้:

```json
{
  "userId": "6709c...",
  "role": "user",
  "iat": 1709000000,
  "exp": 1709003600
}
```

| ข้อมูลใน JWT | ความหมาย |
|-------------|----------|
| `userId` | รหัสประจำตัว user |
| `role` | บทบาท (user หรือ admin) |
| `iat` | เวลาที่ออกบัตร (issued at) |
| `exp` | เวลาที่บัตรหมดอายุ (expiry) |

### Cookie คือที่เก็บ

Cookie เปรียบเหมือน **กระเป๋าตังค์ที่ browser เก็บไว้**

```
ตอน login สำเร็จ:
Backend → สร้าง JWT → ใส่ใน cookie ชื่อ "accessToken" → ส่งกลับไป Frontend
```

**Setting ของ cookie ในโค้ด:**

```javascript
res.cookie("accessToken", token, {
  httpOnly: true,     // JS ใน browser อ่านไม่ได้ → ป้องกัน XSS
  secure: true,       // ส่งผ่าน HTTPS เท่านั้น
  sameSite: "strict", // ส่ง cookie แค่ตอนอยู่ domain เดียวกัน
  maxAge: 3600000     // อยู่ได้ 1 ชั่วโมง (3,600,000 ms)
});
```

| Setting | แปลว่าอะไร | เทียบโลกจริง |
|---------|-----------|-------------|
| `httpOnly: true` | JS ใน browser อ่าน cookie นี้ไม่ได้ | กระเป๋าตังค์มีกุญแจล็อก — คนขโมย (XSS) เปิดไม่ได้ |
| `secure: true` | ส่งผ่าน HTTPS เท่านั้น | ส่งของกับรถหุ้มเกราะ ไม่ใช่รถเปิดหลัง |
| `sameSite: "strict"` | ส่งแค่ตอนอยู่ domain เดียวกัน | "ใช้ได้ในบ้านตัวเองเท่านั้น" |
| `maxAge: 3600000` | อยู่ได้ 1 ชม. | บัตรเข้าสวนสนุกใช้ได้ 1 ชม. |

### Flow การทำงานทั้งหมด

```
ล็อกอิน:
            ┌─────────────────────┐
            │   POST /api/users/  │
            │   login             │
            │   {email, password} │
            └────────┬────────────┘
                     │
                     ▼
            ┌─────────────────────┐
            │  1. ตรวจ email +    │
            │     password ใน DB  │
            │  2. สร้าง JWT       │
            │     payload: {      │
            │       userId,       │
            │       role          │
            │     }               │
            │     expiresIn: "1h" │
            │  3. ใส่ใน cookie     │
            │     "accessToken"   │
            └────────┬────────────┘
                     │
                     ▼
            ┌─────────────────────┐
            │  ส่ง cookie กลับ     │
            │  ไป Frontend        │
            └─────────────────────┘

เรียก API ทั่วไป (ต้องล็อกอิน):
            ┌─────────────────────┐
            │  GET /api/users/    │
            │  profile            │
            │  (cookie แนบไป)     │
            └────────┬────────────┘
                     │
                     ▼
            ┌─────────────────────┐
            │  authUser middleware │
            │  1. อ่าน cookie      │
            │     "accessToken"   │
            │  2. jwt.verify()    │
            │  3. เก็บ userId +   │
            │     role ใน req.user│
            │  4. next() → ผ่าน   │
            └────────┬────────────┘
                     │
                     ▼
            ┌─────────────────────┐
            │  Controller ทำงาน   │
            │  ต่อได้             │
            └─────────────────────┘
```

---

## 7. ฐานข้อมูล MongoDB

MongoDB คือฐานข้อมูลที่เก็บข้อมูลทุกอย่างของระบบ

### โครงสร้าง

ระบบนี้มีฐานข้อมูลชื่อ `group5_ecommerce` แบ่งเป็น 5 ตู้ (collection):

```
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│   🗄️  MongoDB Database: group5_ecommerce                    │
│                                                             │
│   ┌─────────────┐  ┌─────────────┐  ┌─────────────┐        │
│   │   Users     │  │  Products   │  │ Categories  │        │
│   │─────────────│  │─────────────│  │─────────────│        │
│   │ username    │  │ productname │  │ categoryname│        │
│   │ email       │  │ price       │  │ description │        │
│   │ password    │  │ quantity    │  │ image       │        │
│   │ (hashed)    │  │ categoryId  │  └─────────────┘        │
│   │ role        │  │ images[]    │                         │
│   │ tel         │  │ isActive    │     ┌─────────────┐     │
│   │ address[]   │  └─────────────┘     │   Orders    │     │
│   └─────────────┘                      │─────────────│     │
│                                         │ userId      │     │
│   ┌─────────────┐                      │ items[]     │     │
│   │   Carts     │                      │ total       │     │
│   │─────────────│                      │ status      │     │
│   │ userId      │                      │ shipping    │     │
│   │ items[]     │                      │ address     │     │
│   │   productId │                      │ payment     │     │
│   │   quantity  │                      └─────────────┘     │
│   │   price     │                                           │
│   └─────────────┘                                           │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### แต่ละ collection เก็บอะไร?

| Collection | เก็บอะไร | ตัวอย่างข้อมูล |
|-----------|---------|--------------|
| `users` | ข้อมูลผู้ใช้ทั้งหมด | ชื่อ, email, รหัสผ่าน (เข้ารหัส), ที่อยู่ |
| `products` | สินค้าทั้งหมด | ชื่อสินค้า, ราคา, จำนวนใน stock, รูปภาพ |
| `categories` | หมวดหมู่สินค้า | ชื่อหมวด, คำอธิบาย |
| `carts` | ตะกร้าสินค้า | ของใคร, มีอะไรบ้าง, จำนวนเท่าไหร่ |
| `orders` | คำสั่งซื้อ | ใครซื้อ, ซื้ออะไร, ราคาเท่าไหร่, สถานะ |

### ความสัมพันธ์ระหว่างข้อมูล

```
User (1) ──── has ──── (1) Cart         ← ผู้ใช้ 1 คน มี 1 ตะกร้า
User (1) ──── has ──── (N) Order        ← ผู้ใช้ 1 คน มีหลายออเดอร์
Category (1) ── has ── (N) Product      ← 1 หมวด มีหลายสินค้า
Cart (N) ──── has ──── (N) Product      ← ตะกร้ามีหลายสินค้า, สินค้าอยู่หลายตะกร้า
Order (N) ──── has ─── (N) Product      ← ออเดอร์มีหลายสินค้า
```

---

**อ้างอิงจากโค้ดจริง:**
- `src/config/mongoDB.js` — ตั้งค่าการเชื่อมต่อ
- ไฟล์ Model ทั้งหมดใน `src/modules/*/`

---

## 📖 ตารางศัพท์全集

| คำศัพท์ | ความหมาย | อุปมา |
|---------|---------|-------|
| **Frontend** | ส่วนที่ user เห็นและโต้ตอบ | หน้าร้านอาหาร — เมนู, โต๊ะ, พนักงานเสิร์ฟ |
| **Backend** | ส่วนที่ประมวลผล logic | ครัว — พ่อครัว, เตา, อุปกรณ์ |
| **Database** | ส่วนที่เก็บข้อมูลทั้งหมด | ตู้เย็น — วัตถุดิบทุกอย่าง |
| **API** | ช่องทางที่ Frontend คุยกับ Backend | ใบสั่งอาหารที่เขียนส่งไปครัว |
| **Request** | สิ่งที่ Frontend ส่งไป Backend | ใบสั่งอาหารที่เขียนรายการที่ต้องการ |
| **Response** | สิ่งที่ Backend ส่งกลับมา | อาหารที่เสิร์ฟออกมา |
| **Endpoint** | URL เฉพาะของแต่ละฟังก์ชัน | ช่องใส่ใบสั่งของแต่ละเมนู |
| **Middleware** | ฟังก์ชันกรอง request ก่อนถึง Controller | ด่านตรวจ — ตรวจบัตร, เช็คกระเป๋า |
| **Route** | เส้นทางที่บอกว่า request ไปที่ไหน | ป้ายบอกทางในร้าน |
| **Controller** | ฟังก์ชันที่ทำงานจริงๆ | พ่อครัวที่ทำอาหารตามใบสั่ง |
| **Model** | โครงสร้างของข้อมูลใน DB | แม่พิมพ์หรือแบบฟอร์ม |
| **JWT** | Token สำหรับยืนยันตัวตน | บัตรผ่าน — พิสูจน์ว่า "ฉันคือใคร" |
| **Cookie** | ข้อมูลเล็กๆ ที่ browser เก็บไว้ | กระเป๋าตังค์ที่พกติดตัว |

---

## 🔄 Flow ครบวงจรตั้งแต่ต้นจนจบ

สมมติว่า user ต้องการ **ล็อกอิน → ดูสินค้า → เพิ่มสินค้าในตะกร้า → สั่งซื้อ**

```
1️⃣ ล็อกอิน
───────────
Frontend                    Backend                     MongoDB
   │                          │                          │
   │──POST /api/users/login──→│                          │
   │  {email, password}       │──findOne({email})───────→│
   │                          │←──user document─────────│
   │                          │ ตรวจ password (bcrypt)   │
   │                          │ สร้าง JWT {userId,role}  │
   │←──cookie(accessToken)────│                          │
   │                          │                          │
2️⃣ ดูสินค้า
───────────
   │──GET /api/products──────→│                          │
   │  cookie แนบไป           │ authUser → ตรวจ token   │
   │                          │──find({})───────────────→│
   │                          │←──products[]────────────│
   │←──{success, data[]}──────│                          │
   │                          │                          │
3️⃣ หยิบสินค้าใส่ตะกร้า
──────────────────
   │──POST /api/carts────────→│                          │
   │  {productId, quantity}   │ authUser → ตรวจ token   │
   │  cookie แนบไป           │──findOne({userId})──────→│
   │                          │←──cart document─────────│
   │                          │ อัปเดต items ใน cart    │
   │                          │──save()────────────────→│
   │                          │←──saved cart───────────│
   │←──{success, data}────────│                          │
   │                          │                          │
4️⃣ สั่งซื้อ (Checkout)
─────────────────
   │──POST /api/orders───────→│                          │
   │  {shippingAddress}       │ authUser → ตรวจ token   │
   │  cookie แนบไป           │ ดึง cart จาก DB         │
   │                          │ ลด quantity ใน stock    │
   │                          │──updateMany()──────────→│
   │                          │ สร้าง order document    │
   │                          │──save()────────────────→│
   │                          │ ลบ cart (reset)        │
   │                          │──deleteOne()───────────→│
   │←──{success, order}───────│                          │
```

---

## 💡 Summary สรุปสั้นๆ

```
Frontend (React)        = หน้าร้าน — user คลิก, กรอก, เห็นผล
         ↓ request (HTTP + cookie)
Backend  (Express)      = ครัว — รับคำสั่ง, ตรวจสอบ, คิด logic
         ↓ query (find, save, delete)
Database (MongoDB)      = ตู้เย็น — เก็บ users, products, orders
         ↑ response (JSON document, saved)
Backend  ส่งกลับ
         ↑ response (JSON)
Frontend แสดงผล
```

**จำง่ายๆ:** Frontend ถาม → Backend คิด → Database จำ → Backend ส่ง → Frontend โชว์
