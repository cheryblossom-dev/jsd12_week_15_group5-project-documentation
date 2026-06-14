# ไฟล์ที่ 7 — Admin Module, Stock Utils และ Workflow ภาพรวมทั้งระบบ

> **📖 วิธีการอ่านไฟล์นี้:**
> 
> | ส่วน | เนื้อหา | เหมาะกับ |
> |------|--------|---------|
> | **ส่วนที่ 1 — Stock Utils** | ระบบเช็ค stock ป้องกัน oversell | มือใหม่ อ่านก่อน |
> | **ส่วนที่ 2 — Admin Controller** | อ่านโค้ด admin dashboard | มือใหม่ |
> | **ส่วนที่ 3 — Workflow ภาพรวม** | ภาพรวมทั้งระบบ + แผนผังไฟล์ | คนอยากเห็นภาพรวม |
> | **ส่วนที่ 4 — API Reference** | ตัวอย่าง request/response, curl test | คนเริ่มคล่อง |
> | **ส่วนที่ 5 — Admin Credentials** | ข้อมูลล็อกอิน admin + seed data | คนเริ่มคล่อง |

---

## `src/utils/stock.utils.js` — ระบบตรวจ Stock จริง

### ทำไมต้องมีไฟล์นี้?

ปัญหา: สินค้ามี quantity = 10 แต่มี 5 คนใส่ตะกร้าคนละ 3 ชิ้น (รวม 15) — ถ้าเช็คแค่ `product.quantity` จะคิดว่าพอ แต่จริงๆ ไม่พอ

วิธีแก้: นับว่าตอนนี้ทั่วระบบมีใครจอง/ล็อค stock ไว้เท่าไรแล้ว ทั้งจาก Cart และ Pending Orders

```js
import mongoose from "mongoose";
import { Cart } from "../modules/carts/cart.model.js";
```

> นำเข้า mongoose สำหรับ aggregate และ Cart model

```js
export const getGlobalUnitsReserved = async (productId) => {
```

> ฟังก์ชัน async รับ productId และคืนค่าจำนวนหน่วยทั้งหมดที่ถูก "ล็อค" ไว้ทั่วระบบ

```js
  try {
    const prodId = new mongoose.Types.ObjectId(productId);
```

> แปลง productId เป็น ObjectId format ที่ MongoDB ใช้ใน aggregate

---

**ขั้นที่ 1: นับของที่อยู่ใน Cart ทั่วระบบ**

```js
    const cartResult = await Cart.aggregate([
      { $unwind: "$items" },
```

> `$unwind` แตก array items ออกเป็น document ย่อยทีละตัว
> เช่น Cart มี 3 items → กลายเป็น 3 documents

```js
      { $match: { "items.productId": prodId } },
```

> กรองเฉพาะ items ที่เป็นสินค้านี้

```js
      { $group: { _id: null, total: { $sum: "$items.quantity" } } },
    ]);
    const heldInCarts = cartResult.length > 0 ? cartResult[0].total : 0;
```

> รวม quantity ทั้งหมดจากทุก Cart — ถ้าไม่มีใครใส่ตะกร้า ได้ 0

---

**ขั้นที่ 2: นับของที่อยู่ใน Pending Orders**

```js
    const orderResult = await mongoose.model("Order").aggregate([
      { $match: { status: "Pending" } },
```

> กรองเฉพาะ Orders ที่ยัง Pending (สั่งแล้วแต่ยังไม่ชำระ)
> Orders ที่ Paid ไปแล้ว → stock ถูกตัดออกจากฐานข้อมูลจริงแล้ว ไม่ต้องนับซ้ำ
> Orders ที่ Canceled → ไม่นับ เพราะยกเลิกแล้ว

```js
      { $unwind: "$items" },
      { $match: { "items.productId": prodId } },
      { $group: { _id: null, total: { $sum: "$items.quantity" } } },
    ]);
    const heldInPendingOrders = orderResult.length > 0 ? orderResult[0].total : 0;
```

> วิธีเดียวกัน — รวม quantity จาก Pending Orders ทั้งหมด

```js
return heldInCarts + heldInPendingOrders;
```

> คืนค่ารวมทั้งหมดที่ถูกจองไว้ทั่วระบบ

```js
  } catch (error) {
    console.error("Error calculating global reserved units:", error);
    throw error;
  }
```

> ถ้า error → log และ throw ให้ caller จัดการต่อ

---

### สูตรคำนวณ Stock ที่เหลือจริง

```
globalUnitsHeld        = heldInCarts + heldInPendingOrders
totalReservedByOthers  = globalUnitsHeld - currentUserInCart
realAvailableStock     = product.quantity - totalReservedByOthers
```

ตัวอย่าง:

- product.quantity = 10
- User A มีในตะกร้า 3 ชิ้น (ตัวเอง)
- User B มีในตะกร้า 4 ชิ้น (คนอื่น)
- มี Pending Order 2 ชิ้น (คนอื่น)
- globalUnitsHeld = 3 + 4 + 2 = 9
- totalReservedByOthers = 9 - 3 = 6 (ของคนอื่น)
- realAvailableStock = 10 - 6 = 4 (User A สามารถเพิ่มได้อีกแค่ 4)

---

## `src/modules/admin/admin.controller.js`

```js
import { Product } from "../products/product.model.js";
import { User } from "../user/user.model.js";
import { Order } from "../order/order.model.js";
```

> นำเข้า 3 model ที่ต้องการข้อมูลสำหรับ dashboard admin

---

### ฟังก์ชัน 1: `getAdminProducts` — ดูสินค้าทั้งหมดแบบ Admin (GET /api/admin/products)

```js
export const getAdminProducts = async (req, res, next) => {
  const products = await Product.find({}).sort({ createdAt: -1 });
```

> ดึงสินค้า **ทุกชิ้น** รวมที่ isActive: false ด้วย (ต่างจาก `/api/products` ที่ filter เฉพาะ active)
> เรียงจากใหม่สุดก่อน — ให้ admin เห็นสินค้าล่าสุดก่อน

```js
return res
  .status(200)
  .json({ success: true, count: products.length, data: products });
```

> ส่งกลับพร้อม count เพื่อ admin จะได้รู้จำนวนทั้งหมดทันที

---

### ฟังก์ชัน 2: `getAdminStats` — ข้อมูลสถิติ Dashboard (GET /api/admin/stats)

```js
export const getAdminStats = async (req, res, next) => {
  const [totalProducts, totalCustomers, totalOrders, revenueResult] = await Promise.all([
```

> ใช้ `Promise.all` เพื่อรัน 4 queries พร้อมกัน (parallel) แทนที่จะรอทีละอัน — เร็วกว่ามาก

```js
    Product.countDocuments({ isActive: true }),
```

> นับสินค้าที่ active เท่านั้น (ไม่นับที่ถูก soft delete)

```js
    User.countDocuments({ role: "user" }),
```

> นับเฉพาะ user ทั่วไป ไม่นับ admin

```js
    Order.countDocuments(),
```

> นับออเดอร์ทั้งหมดทุกสถานะ

```js
    Order.aggregate([
      { $match: { status: "Paid" } },
      { $group: { _id: null, total: { $sum: "$total" } } },
    ]),
```

> คำนวณรายได้รวม โดยรวมเฉพาะ Order ที่ Paid แล้ว
>
> - `$match` กรองเฉพาะ Paid
> - `$group` รวมค่า total ทุกออเดอร์เข้าด้วยกัน

```js
return res.status(200).json({
  success: true,
  data: {
    totalProducts,
    totalCustomers,
    totalOrders,
    totalRevenue: revenueResult[0]?.total ?? 0,
  },
});
```

> `revenueResult[0]?.total ?? 0` — ถ้ายังไม่มี Paid Order เลย aggregate จะได้ [] ว่างเปล่า ดังนั้นใช้ `??` เพื่อ fallback เป็น 0

---

### ฟังก์ชัน 3: `getAdminOrders` — ดูทุกออเดอร์ (GET /api/admin/orders)

```js
export const getAdminOrders = async (req, res, next) => {
  const orders = await Order.find()
    .sort({ createdAt: -1 })
    .populate("userId", "username email tel");
```

> ดึงทุกออเดอร์ เรียงใหม่สุดก่อน และ populate ข้อมูล user เฉพาะ field ที่จำเป็น

> หมายเหตุ: endpoint นี้ซ้ำซ้อนกับ `getAllOrders` ใน order.controller.js เกือบทุกอย่าง — เป็นจุดที่อาจ refactor รวมกันได้

---

## ภาพรวม Workflow ทั้งระบบ

### Request Flow หลัก

```
Browser/Frontend
      ↓  HTTP Request
server.js
  ├── app.set('trust proxy', 1)   → เชื่อ proxy layer แรก (rate limit จะได้ใช้ IP จริง)
  ├── helmet()                    → เพิ่ม security headers
  ├── cors()                      → เช็ค origin ว่าอนุญาตไหม
  ├── express.json()              → แปลง request body เป็น JS object
  ├── cookieParser()              → อ่าน cookies (สำหรับ JWT)
  ├── limiter                     → เช็ค rate limit (500 req / 15 นาที / IP)
  ├── GET /                       → health check route — ยืนยัน server ทำงาน
  ├── /api → apiRoutes
  │           ├── /users     → user.routes.js
  │           ├── /products  → products.routes.js
  │           ├── /categories → categories.routes.js
  │           ├── /carts     → cart.routes.js
  │           ├── /orders    → order.routes.js
  │           └── /admin     → admin.routes.js
  └── errorHandler               → จับ error ที่ throw มาแล้วส่ง response กลับ
```

---

### Auth Flow (Login)

```
POST /api/users/login
      ↓
userLogin controller:
  1. เช็ค email + password มาครบไหม
  2. หา User ใน DB ด้วย email (include password field)
  3. bcrypt.compare(password, hashedPassword) → ตรวจรหัสผ่าน
  4. jwt.sign({ userId, role }, JWT_SECRET, { expiresIn: "1h" }) → สร้าง token
  5. res.cookie("accessToken", token, { httpOnly, secure, sameSite }) → ฝัง cookie
  6. ส่งกลับข้อมูล user (ไม่มี password)
```

---

### Protected Route Flow

```
Request ที่ต้องการ auth
      ↓
authUser middleware:
  1. อ่าน req.cookies.accessToken
  2. jwt.verify(token, JWT_SECRET) → ถอดรหัส token
  3. req.user = { userId, role } → ฝังข้อมูลไว้ใน request
  4. next() → ส่งต่อไป controller

  [ถ้า token ไม่มีหรือหมดอายุ → 401 Unauthorized]

adminOnly middleware (ถ้าต้องการ):
  1. เช็ค req.user.role === "admin"
  2. next() → ส่งต่อไป controller

  [ถ้าไม่ใช่ admin → 403 Forbidden]
```

---

### Cart Flow

```
POST /api/carts (เพิ่มสินค้า)
      ↓
authUser → ดึง userId
      ↓
addToCart controller:
  1. เช็ค productId และ quantity valid
  2. ดึง Product → เช็ค isActive
  3. หา Cart ของ user นี้ (ถ้าไม่มีสร้างใหม่)
  4. ดึง currentInCart (ของที่อยู่ในตะกร้าแล้ว)
  5. getGlobalUnitsReserved(productId) → นับทั่วระบบ
  6. คำนวณ realAvailableStock
  7. ถ้าพอ → เพิ่ม/อัปเดต items
  8. save cart
  9. populate แล้วส่งกลับ
```

---

### Checkout & Order Flow

```
POST /api/orders/checkout
      ↓
authUser → ดึง userId
      ↓
createOrder controller:
  1. เช็ค paymentMethod
  2. ดึง User → เช็ค/เลือกที่อยู่
  3. ดึง Cart → เช็คไม่ว่าง
  4. วนลูปทุก item:
     - เช็ค product isActive
     - เช็ค realAvailableStock
     - สร้าง snapshot (ชื่อ+ราคา)
  5. คำนวณ subtotal + shippingFee + total
  6. สร้าง Order (status: Pending)
  7. ล้าง Cart
  8. ส่งกลับ Order

PUT /api/orders/:orderId (เปลี่ยนสถานะ)
      ↓
updateOrder controller (ใช้ MongoDB Transaction):
  Pending → Paid:      ตัด stock จริงใน Product (atomic)
  Paid → Canceled:     คืน stock กลับ
  Pending → Canceled:  ไม่ต้องทำอะไร (stock ถูกปลดล็อกอัตโนมัติ)
  Paid/Canceled → Pending: ❌ ห้าม
```

---

### Error Flow

```
Controller throw error หรือ next(error)
      ↓
errorHandler middleware (error.middleware.js):
  - CastError (MongoDB ID format ผิด) → 400
  - ValidationError (missing required fields) → 400 + บอกทุก field ที่ผิด
  - Duplicate key (email/productname ซ้ำ) → 400
  - อื่นๆ → 500
      ↓
ส่ง JSON response:
{
  success: false,
  error: {
    status,
    message,
    path,
    method,
    timestamp
  }
}
```

---

## จุดสำคัญและข้อควรระวัง

### ✅ จุดที่ทำได้ดี

| จุด                 | รายละเอียด                                                    |
| ------------------- | ------------------------------------------------------------- |
| Historical snapshot | Order เก็บชื่อ+ราคาสินค้า ณ เวลาสั่ง ไม่กระทบถ้าแก้ภายหลัง    |
| MongoDB Transaction | updateOrder ใช้ session ป้องกัน race condition ตอนตัด stock   |
| Global stock check  | getGlobalUnitsReserved ป้องกัน oversell จากหลาย user พร้อมกัน |
| Soft delete         | สินค้าไม่หายจาก DB แค่ isActive: false                        |
| Rate limiter        | ป้องกัน DDoS/brute force (500 req/15 min/IP)                  |
| Cart TTL            | Cart ว่างจะหายเองใน 1 วัน (MongoDB TTL index)                 |
| Password hashing    | bcrypt.hash ก่อน save ทุกครั้งผ่าน pre-save hook              |

### ⚠️ จุดบกพร่องที่พบ

| จุด                            | รายละเอียด                                                                                            |
| ------------------------------ | ----------------------------------------------------------------------------------------------------- |
| Categories ไม่มี auth          | POST/PUT/DELETE `/api/categories` ทุกคนทำได้ ควรเพิ่ม adminOnly                                       |
| updateOrder ไม่ lock adminOnly | route ให้ user ธรรมดา access ได้ด้วย แต่ logic ภายในไม่ได้แบ่งสิทธิ์                                  |
| getOrder ไม่เช็ค ownership     | user ใดก็ได้ดูออเดอร์ของคนอื่นได้ถ้ารู้ orderId                                                       |
| Admin endpoints ซ้ำซ้อน        | /api/admin/orders และ /api/orders/all ทำสิ่งเดียวกัน                                                  |
| getUsers ส่ง password field    | User.find() ไม่ได้ select('-password') อาจส่ง hash มาด้วย (แต่ schema มี `select: false` ใน password field — password ถูก exclude โดย default ดังนั้นจึงไม่ leak จริง) |

---

## แผนผังไฟล์ทั้งหมด

```
project-root/
├── package.json              ← dependencies และ scripts
├── .env                      ← config ลับ (MONGODB_URI, JWT_SECRET, PORT)
├── seed-users-mockdata.js    ← สร้าง user ทดสอบ 10 คน
└── src/
    ├── server.js             ← จุดเริ่มต้น: setup middleware + start server
    ├── config/
    │   ├── cors.config.js    ← กำหนด origin ที่อนุญาต
    │   └── mongoDB.js        ← เชื่อมต่อ MongoDB
    ├── middleware/
    │   ├── authUser.js       ← authUser + adminOnly
    │   ├── rateLimiter.js    ← จำกัด request ต่อ IP
    │   └── error.middleware.js ← จัดการ error ทุกประเภท
    ├── routes/
    │   ├── index.js          ← รวม routes ทั้งหมด
    │   ├── user.routes.js
    │   ├── products.routes.js
    │   ├── categories.routes.js
    │   ├── cart.routes.js
    │   ├── order.routes.js
    │   └── admin.routes.js
    ├── modules/
    │   ├── user/
    │   │   ├── user.model.js       ← Schema User + bcrypt pre-save hook
    │   │   ├── address.model.js    ← Schema ที่อยู่ (reuse ใน Order ด้วย)
    │   │   └── user.controller.js  ← CRUD + login + logout + address
    │   ├── products/
    │   │   ├── product.model.js
    │   │   └── product.controller.js ← CRUD + pagination + soft delete
    │   ├── categories/
    │   │   ├── category.model.js
    │   │   └── categories.controller.js
    │   ├── carts/
    │   │   ├── cart.model.js       ← TTL 1 วัน
    │   │   └── cart.controller.js  ← add/edit/remove/clear + stock check
    │   ├── order/
    │   │   ├── order.model.js
    │   │   ├── orderItem.model.js  ← subdocument
    │   │   └── order.controller.js ← checkout + status transition + transaction
    │   └── admin/
    │       └── admin.controller.js ← stats + products + orders สำหรับ admin
    └── utils/
        └── stock.utils.js    ← getGlobalUnitsReserved (core stock logic)
```

---

### 📋 API Reference — Admin Endpoints

#### ดู Dashboard Stats — GET /api/admin/stats

**Auth:** ✅ ต้องเป็น **admin**

**Response (200):**
```json
{
  "success": true,
  "data": {
    "totalProducts": 25,
    "totalCustomers": 100,
    "totalOrders": 45,
    "totalRevenue": 25000
  }
}
```

#### ดูสินค้าทั้งหมด (รวม inactive) — GET /api/admin/products

**Auth:** ✅ ต้องเป็น **admin**

**Response (200):**
```json
{
  "success": true,
  "count": 30,
  "data": [
    {
      "_id": "...",
      "productname": "ข้าวผัดกระเพราไก่",
      "isActive": true,
      ...
    },
    {
      "_id": "...",
      "productname": "สินค้าที่ถูกลบ",
      "isActive": false,
      ...
    }
  ]
}
```

> ต่างจาก `/api/products` (public) ที่ไม่แสดงของที่ `isActive: false`

#### ดูออเดอร์ทั้งหมด — GET /api/admin/orders

**Auth:** ✅ ต้องเป็น **admin**

**Response (200):**
```json
{
  "success": true,
  "count": 45,
  "data": [
    {
      "_id": "...",
      "userId": { "_id": "...", "username": "somchai", "email": "..." },
      "items": [...],
      "total": 140,
      "status": "Pending",
      "createdAt": "..."
    }
  ]
}
```

> เหมือน `/api/orders/all` — ควร refactor รวมกัน

### 🧪 ทดสอบ API ด้วย curl (ต้องเป็น admin)

```bash
# 1. ล็อกอินด้วย admin account
# (สมมติมี admin ในระบบแล้ว)
curl -X POST http://localhost:3000/api/users/login \
  -H "Content-Type: application/json" \
  -c admin_cookies.txt \
  -d '{"email":"admin@example.com","password":"adminpassword"}'

# 2. ดู stats
curl http://localhost:3000/api/admin/stats -b admin_cookies.txt

# 3. ดูสินค้าทั้งหมด (รวม inactive)
curl http://localhost:3000/api/admin/products -b admin_cookies.txt

# 4. ดูออเดอร์ทั้งหมด
curl http://localhost:3000/api/admin/orders -b admin_cookies.txt

# 5. สร้างสินค้าใหม่ (admin เท่านั้น)
curl -X POST http://localhost:3000/api/products \
  -H "Content-Type: application/json" \
  -b admin_cookies.txt \
  -d '{"productname":"เมนูใหม่","price":65,"categoryId":"ใส่IDcategory","quantity":50}'

# 6. Soft delete สินค้า
curl -X DELETE http://localhost:3000/api/products/<ใส่productId> \
  -b admin_cookies.txt
```

### 🔐 วิธีสร้าง Admin Account (Seed Data)

โปรเจกต์นี้มี seed script ที่สร้าง admin account ให้อัตโนมัติ:

```bash
npm run userseed
```

**Admin credentials (ใช้ล็อกอินจริง):**

| ช่อง | ค่า |
|------|-----|
| **Email** | `admin@admin.com` |
| **Password** | `admin12345` |
| **Role** | admin |

**Admin ทดสอบเพิ่มเติมใน seed:**

| ชื่อ | Email | Password | Role |
|------|-------|----------|------|
| admin | admin@admin.com | admin12345 | 🛡️ admin |
| john_doe | john@example.com | password123 | 👤 user |
| jane_smith | jane@example.com | password123 | 👤 user |
| bob_marley | bob@example.com | password123 | 👤 user |
| alice_wonder | alice@example.com | password123 | 👤 user |
| tom_riddle | tom@example.com | password123 | 👤 user |
| jerry_mouse | jerry@example.com | password123 | 👤 user |
| harry_potter | harry@example.com | password123 | 👤 user |
| hermione_granger | hermione@example.com | password123 | 👤 user |
| ron_weasley | ron@example.com | password123 | 👤 user |

> seed script จะตรวจก่อนว่ามี email นี้หรือยัง — ถ้ามีแล้วจะข้าม ไม่สร้างซ้ำ
> รัน `npm run userseed` กี่ครั้งก็ได้ ไม่พัง!

### 🧪 คำสั่ง curl สำหรับทดสอบ Admin

```bash
# ล็อกอิน admin (บันทึก cookie)
curl -X POST http://localhost:3000/api/users/login \
  -H "Content-Type: application/json" \
  -c admin_cookies.txt \
  -d '{"email":"admin@admin.com","password":"admin12345"}'

# ดู dashboard stats
curl http://localhost:3000/api/admin/stats -b admin_cookies.txt

# ดูสินค้าทั้งหมด (รวม inactive)
curl http://localhost:3000/api/admin/products -b admin_cookies.txt

# ดูออเดอร์ทั้งหมด
curl http://localhost:3000/api/admin/orders -b admin_cookies.txt

# สร้างสินค้าใหม่
curl -X POST http://localhost:3000/api/products \
  -H "Content-Type: application/json" \
  -b admin_cookies.txt \
  -d '{"productname":"ข้าวผัดกระเพราหมูกรอบ","price":60,"categoryId":"ใส่IDcategory","quantity":100}'
```

### 🧩 สรุปทุก Flow ในภาพเดียว

```
┌──────────┐     ┌──────────┐     ┌───────────┐     ┌──────────┐
│  ดูสินค้า  │     │ หยิบใส่   │     │ เช็คstock  │     │ สั่งซื้อ   │
│  โดยไม่   │ ──→ │ ตะกร้า   │ ──→ │ ทั่วระบบ   │ ──→ │ (checkout)│
│  ล็อกอิน  │     │ (ต้อง    │     │ ไม่ให้     │     │ สร้าง     │
│          │     │ ล็อกอิน) │     │ oversell   │     │ Order    │
└──────────┘     └──────────┘     └───────────┘     └────┬─────┘
                                                         │
                                              ┌──────────▼──────────┐
                                              │   สถานะออเดอร์       │
                                              │                     │
                                              │  Pending ──→ Paid   │
                                              │      │              │
                                              │      ▼              │
                                              │  Canceled           │
                                              └────────────────────┘
```
