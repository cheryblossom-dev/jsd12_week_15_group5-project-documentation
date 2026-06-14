---
title: '👤 ตั้งแต่ login ถึงได้ของ'
description: 'เดินตามเส้นทางของผู้ใช้ ตั้งแต่สมัครจนถึงได้รับออร์เดอร์ — อธิบายทีละขั้นตอนว่า backend ทำงานอะไรบ้าง'
---

# 👤 ตั้งแต่ Login ถึงได้ของ

> เอกสารนี้จะพาเดินตาม **เส้นทางของผู้ใช้** ตั้งแต่กดสมัครครั้งแรก จนถึงของมาส่งหน้าบ้าน
> แต่ละขั้นตอนจะบอกว่า **user เห็นอะไร**, **frontend ส่งอะไรไป**, **backend ทำอะไร**, **MongoDB เก็บอะไร**

---

## แผนที่เส้นทาง (Journey Map)

```
สมัคร → login → ดูสินค้า → หยิบลงตะกร้า → checkout → จ่ายเงิน → รอของส่ง
 ①       ②         ③           ④              ⑤         ⑥          ⑦
```

> ในเอกสารนี้ ตัวเลข ① ② ③... คือขั้นตอนต่างๆ ที่จะอธิบายด้านล่าง

---

## ① สมัครสมาชิก (Register)

### สิ่งที่ user ทำ
- กรอกฟอร์ม: ชื่อ, อีเมล, password, เบอร์โทร, ที่อยู่
- กด **"สมัครสมาชิก"**

### สิ่งที่ frontend ทำ
- ไฟล์ `src/services/auth.js` → เรียกฟังก์ชัน `register(userData)` → ส่ง `POST /api/users`
- ส่งข้อมูลเป็น JSON ไปให้ backend

```js
// ประมาณนี้ (ของจริงอาจมีรายละเอียดต่างกันนิดหน่อย)
register({ username, email, password, tel, address })
// → POST /api/users  body: { username, email, password, tel, address }
```

### สิ่งที่ backend ทำ
1. `src/routes/user.routes.js` → จับ request ที่ `/api/users` → ส่งต่อไปยัง `createUser` controller
2. `src/modules/user/user.controller.js` → ฟังก์ชัน `createUser`:
   - **ตรวจ required fields** → มี username, email, password, address ครบไหม?
     - ถ้าขาด → return 400: `"User name, email, password, and all address fields are required"`
   - **ตรวจ email ซ้ำ** → มีคนใช้อีเมลนี้แล้วหรือยัง?
     - ถ้าซ้ำ → return 400: `"Email is already registered!"`
   - **สร้าง user** → `User.create({...})`
     - ตอนสร้าง password จะถูก **hash** ด้วย bcrypt (12 rounds) อัตโนมัติ
     - เกิดจาก `userSchema.pre("save")` ใน `src/modules/user/user.model.js`
   - return 201 พร้อมข้อมูล user (**ไม่มี password** กลับไป)

### สิ่งที่ MongoDB ได้รับ
- **Collection:** `users`
- **Document ตัวอย่าง:**

```json
{
  "_id": "ObjectId('...')",
  "username": "สมชาย",
  "email": "somchai@test.com",
  "password": "$2b$12$... (hashed)",
  "tel": "081-111-1111",
  "role": "user",
  "address": [
    {
      "label": "บ้าน",
      "recieveName": "สมชาย",
      "recieveAddress": "123/4 สุขุมวิท กรุงเทพฯ",
      "recieveTel": "081-111-1111",
      "isDefault": true
    }
  ],
  "createdAt": "2025-01-01T00:00:00.000Z",
  "updatedAt": "2025-01-01T00:00:00.000Z"
}
```

> **password โดน hash แล้ว** → ต่อให้คน hack ไปดูใน DB ก็อ่านไม่ออก

### ASCII Diagram

```
User กรอกฟอร์ม
    ↓
Frontend ส่ง POST /api/users { username, email, password, tel, address }
    ↓ (ข้าม internet)
Backend รับที่ server.js → ผ่าน middleware → route /api/users
    ↓
user.controller.js → createUser()
    ├─ เช็ค required fields → ถ้าขาด → 400
    ├─ เช็ค email ซ้ำ → ถ้าซ้ำ → 400
    └─ ผ่าน → User.create() → bcrypt hash password → save ลง MongoDB
    ↓
Response 201 { success: true, data: { username, email, tel, role } }
```

---

## ② เข้าสู่ระบบ (Login)

### สิ่งที่ user ทำ
- กรอกอีเมล + password
- กด **"เข้าสู่ระบบ"**

### สิ่งที่ frontend ทำ
- `src/services/auth.js` → `login(email, password)` → `POST /api/users/login`
- `src/context/AuthContext.jsx` → `handleLogin`:
  1. เรียก `login()` → backend สร้าง JWT + set cookie
  2. เรียก `getMe()` → `GET /api/users/profile` → โหลดข้อมูล user มาเก็บใน state

### สิ่งที่ backend ทำ
- `src/modules/user/user.controller.js` → ฟังก์ชัน `userLogin`:
  1. **ตรวจ email + password** → มีครบไหม?
     - ถ้าขาด → 400: `"Email and Password is required!"`
  2. **หา user จาก email** → `User.findOne({ email }).select("+password")`
     - ปกติ `password` field ถูกซ่อน (`select: false`) → ต้องใช้ `.select("+password")` ถึงจะดึงออกมา
     - ถ้าไม่เจอ → 401: `"Email '${email}' not found!"`
  3. **ตรวจ password** → `bcrypt.compare(password, foundUser.password)`
     - ถ้าไม่ตรง → 401: `"Wrong password!"`
  4. **ตรง → สร้าง JWT token**
     - payload: `{ userId, role }`
     - secret: `process.env.JWT_SECRET`
     - expires: 1 ชั่วโมง
  5. **ตั้ง cookie** ชื่อ `accessToken`:
     - `httpOnly` → JavaScript ใน browser อ่านไม่ได้ (ป้องกัน XSS)
     - `secure` → ส่งผ่าน HTTPS เท่านั้น (ยกเว้นตอน development)
     - `sameSite` → ป้องกัน CSRF
     - `maxAge` → 1 ชั่วโมง
  6. Response: `"Login success."` + ข้อมูล user

### Cookie ที่ frontend ได้รับ

```http
Set-Cookie: accessToken=eyJhbGciOiJIUzI1NiIs...; HttpOnly; Secure; SameSite=None; Path=/; Max-Age=3600
```

> **Cookie เปรียบเสมือนบัตรผ่าน:** พอ login เสร็จ backend จะแปะบัตรไว้ที่ browser user
> request ครั้งถัดไป browser จะส่งบัตรนี้ไปให้ backend โดยอัตโนมัติ

### ASCII Diagram

```
Login Page
    ↓ email + password
POST /api/users/login
    ↓
Backend: userLogin controller
    ├─ email/password missing? → 400
    ├─ email not found? → 401
    ├─ wrong password? → 401
    └─ OK → sign JWT → set cookie "accessToken"
    ↓
Response 200 + Set-Cookie: accessToken=eyJ...
    ↓
Frontend เก็บ cookie อัตโนมัติ (credentials: "include")
    ↓
เรียก GET /api/users/profile เพื่อโหลด user data
    ↓
AuthContext set user → หน้าเว็บรู้แล้วว่า "user นี้ล็อกอินอยู่"
```

### ตัวอย่าง request/success (curl)

```bash
curl -X POST http://localhost:3000/api/users/login \
  -H "Content-Type: application/json" \
  -c cookies.txt \
  -d '{"email": "somchai@test.com", "password": "mypassword123"}'
```

### ตัวอย่าง success response

```json
{
  "success": true,
  "message": "Login success.",
  "data": {
    "_id": "ObjectId('...')",
    "username": "สมชาย",
    "email": "somchai@test.com",
    "tel": "081-111-1111",
    "role": "user",
    "address": [...]
  }
}
```

---

## ③ ดูสินค้า (Browse Products)

### สิ่งที่ user ทำ
- เปิดหน้าเมนูอาหาร / หน้ารวมสินค้า

### สิ่งที่ frontend ทำ
- `src/services/product.js` → `getProducts({ productname, categoryId, page, limit })` → `GET /api/products?productname=...&page=1&limit=8`
- **ไม่ต้องส่ง cookie** (public endpoint — ไม่ต้อง login ก็ดูได้)
- แสดงสินค้าผ่าน `<ProductCard>` component

### สิ่งที่ backend ทำ
- `src/modules/products/product.controller.js` → ฟังก์ชัน `getProducts`:
  1. **อ่าน query params**:
     - `productname` → search แบบ regex (ไม่ตรงเป๊ะก็เจอ)
     - `categoryId` → กรองตามหมวดหมู่
     - `sort` → `price_asc` หรือ `price_dsc`
     - `page` → default 1
     - `limit` → default 8
  2. **สร้าง filter** → `{ isActive: true }`
     - ถ้า `productname` มี → เพิ่ม `productname: { $regex: productname, $options: "i" }`
     - ถ้า `categoryId` มี → เพิ่ม `categoryId: categoryId`
  3. **sort, skip, limit** → `Product.find(filter).sort(...).skip(...).limit(...)`
  4. Response 200:

```json
{
  "count": 8,
  "pagination": {
    "totalProducts": 50,
    "totalPages": 7,
    "currentPage": 1,
    "limit": 8
  },
  "data": [
    {
      "_id": "...",
      "productname": "อกไก่ปั่น",
      "price": 89,
      "quantity": 100,
      "categoryId": "...",
      "images": ["..."],
      "isActive": true
    }
  ]
}
```

> **isActive:** สินค้าที่โดนลบ (soft delete) จะไม่โผล่ เพราะ filter `isActive: true`

### ASCII Diagram

```
User เปิดหน้าเมนู
    ↓
Frontend GET /api/products?page=1&limit=8
    ↓
Backend (public - ไม่ต้อง login)
    ↓
getProducts → Product.find({ isActive: true }).sort().skip().limit()
    ↓
MongoDB → return เฉพาะสินค้าที่ isActive: true
    ↓
Response 200 { count, pagination, data }
    ↓
Frontend แสดง <ProductCard> ให้ user เห็น
```

---

## ④ หยิบสินค้าลงตะกร้า (Add to Cart)

### สิ่งที่ user ทำ
- คลิก **"หยิบลงตะกร้า"** บนสินค้าที่ต้องการ
- เลือกจำนวน (quantity)

### สิ่งที่ frontend ทำ
- `src/services/cart.js` → `addCart(productId, quantity)` → `POST /api/carts`
- `src/context/CartContext.jsx` → `addItem(product)` → ส่ง productId + selectedQty

### สิ่งที่ backend ทำ
- `src/modules/carts/cart.controller.js` → ฟังก์ชัน `addToCart`:
  1. **ตรวจ productId** → ถ้าไม่มี → 400: `"Product ID is required!"`
  2. **ตรวจ quantity** → ถ้าไม่ใช่จำนวนเต็มบวก → 400: `"Quantity must be a positive integer"`
  3. **หา product** → `Product.findById(productId)`
     - ถ้าไม่เจอ หรือ `isActive: false` → 404: `"Product not found or inactive!"`
  4. **ตรวจ stock** → เรียก `getGlobalUnitsReserved(productId)` จาก `src/utils/stock.utils.js`
     - คำนวณว่า **ตอนนี้มีคนจองสินค้านี้ไปแล้วกี่ชิ้น** (จาก carts + pending orders)
     - available = `product.quantity - reservedByOthers`
     - ถ้าจำนวนที่ขอ > available → 400: `"Cannot add to cart. Only ${n} units are available..."`
  5. **มี item นี้ใน cart อยู่แล้ว?**
     - ถ้ามี → อัพเดท quantity (บวกเพิ่ม)
     - ถ้ายังไม่มี → push item ใหม่: `{ productId, productname, price, quantity }`
  6. Response 200: `"Item added to cart successfully!"`

> **หมายเหตุ:** response เป็น 200 (ไม่ใช่ 201) เพราะไม่ได้สร้าง document ใหม่ทั้งก้อน
> แค่เพิ่ม item เข้าไปใน array ของ cart ที่มีอยู่

### Stock Check Logic (`src/utils/stock.utils.js`)

```
getGlobalUnitsReserved(productId)
    ├─ รวม quantity จาก carts ทุกอันที่มี productId นี้
    └─ รวม quantity จาก orders ที่ status = "Pending"
    └─ return total reserved

Available = product.quantity - reservedByOthers
```

> **อุปมา:** เหมือนร้านข้าวมันไก่
> - product.quantity = ไก่ที่เหลือในหม้อ (100 ชิ้น)
> - reservedByOthers = คนที่สั่งไว้แล้วแต่ยังไม่ได้รับ (30 ชิ้น)
> - available = 70 ชิ้นที่หยิบเพิ่มได้จริง

### ASCII Diagram

```
User คลิก "หยิบลงตะกร้า" (productId + quantity)
    ↓
POST /api/carts  body: { productId, quantity }
    ↓
Backend: addToCart controller
    ├─ เช็ค productId → ถ้าไม่มี → 400
    ├─ เช็ค quantity → ถ้าไม่ถูก → 400
    ├─ หา product → ถ้าไม่เจอ → 404
    ├─ ตรวจ stock → getGlobalUnitsReserved()
    │   ├─ รวมจาก carts อื่น
    │   └─ รวมจาก pending orders
    │   └─ available = product.quantity - reserved
    ├─ มีใน cart แล้ว? → บวกจำนวน / push ใหม่
    └─ Response 200 "Item added"
```

---

## ⑤ สั่งซื้อ (Checkout)

### สิ่งที่ user ทำ
- กด **"ไปชำระเงิน"**
- เลือกวิธีการชำระเงิน (Cash on Delivery / โอน)
- เลือกที่อยู่จัดส่ง
- กด **"ยืนยันคำสั่งซื้อ"**

### สิ่งที่ frontend ทำ
- `src/services/order.js` → `createOrder({ paymentMethod, addressId })` → `POST /api/orders/checkout`
- ส่ง cookie (ต้อง login) + body

### สิ่งที่ backend ทำ
- `src/modules/order/order.controller.js` → ฟังก์ชัน `createOrder`:
  1. **ตรวจ paymentMethod** → ถ้าไม่มี → 400: `"Payment method is required!"`
  2. **หา user + address** → `User.findById(userId)`
     - ใช้ addressId ที่ส่งมา find ใน `user.address` array
     - ถ้าไม่เจอ → 400: `"No delivery address profiles found..."`
  3. **หา cart** → `Cart.findOne({ userId }).populate("items.productId")`
     - ถ้าไม่มี cart หรือ cart ว่าง → 400: `"Cannot place order, your cart is empty!"`
  4. **ตรวจสินค้าทีละตัว** → ตัวไหนไม่ active หรือถูกลบ → 404: `"Product '${name}' is no longer available."`
  5. **ตรวจ stock ทีละตัว** → ใช้ `getGlobalUnitsReserved()` อีกครั้ง
     - ถ้า stock ไม่พอ → 400: `"Stock reservation failed for '${name}'..."`
  6. **คำนวณราคา**:
     - `subtotal` = ผลรวมของ `price × quantity` แต่ละ item
     - `shippingFee` = 30 (ค่าจัดส่งคงที่)
     - `total` = `subtotal + shippingFee`
  7. **สร้าง Order** → `Order.create({ userId, items, deliveryAddress, subtotal, shippingFee, total, paymentMethod, status: "Pending" })`
  8. **ล้าง cart** → ลบ items ใน cart ทิ้ง (แต่ cart document ยังอยู่)
  9. Response 201: `"Order placed successfully!..."`

### Order ที่ถูกสร้าง

```json
{
  "_id": "ObjectId('...')",
  "userId": "ObjectId('...')",
  "items": [
    {
      "productId": "ObjectId('...')",
      "productname": "อกไก่ปั่น",
      "price": 89,
      "quantity": 2
    }
  ],
  "deliveryAddress": {
    "label": "บ้าน",
    "recieveName": "สมชาย",
    "recieveAddress": "123/4 สุขุมวิท กรุงเทพฯ",
    "recieveTel": "081-111-1111"
  },
  "subtotal": 178,
  "shippingFee": 30,
  "total": 208,
  "paymentMethod": "Cash on Delivery",
  "status": "Pending",
  "createdAt": "2025-01-01T00:00:00.000Z",
  "updatedAt": "2025-01-01T00:00:00.000Z"
}
```

> **สิ่งสำคัญ:** ตอนสร้าง order ข้อมูลสินค้า (productname, price) จะถูก **snapshot** (ก็อปปี้มา)
> ต่อให้ admin แก้ราคาทีหลัง ราคาใน order จะไม่เปลี่ยน!

### ASCII Diagram

```
User กด "ยืนยันคำสั่งซื้อ"
    ↓
POST /api/orders/checkout  body: { paymentMethod, addressId }
    ↓
Backend: createOrder controller
    ├─ เช็ค paymentMethod → ถ้าไม่มี → 400
    ├─ หา user + address → ถ้าไม่เจอ → 400
    ├─ หา cart → ถ้าว่าง → 400
    ├─ ตรวจสินค้าทีละตัว → 404 ถ้าหาย
    ├─ ตรวจ stock ทีละตัว → 400 ถ้าไม่พอ
    ├─ คำนวณ subtotal + shippingFee(30) + total
    ├─ Order.create({ status: "Pending" })
    ├─ ล้าง cart (ลบ items)
    └─ Response 201 "Order placed!"
```

---

## ⑥ ชำระเงิน (Payment → Paid)

### สิ่งที่ user ทำ
- ยืนยันการชำระเงิน (กด "จ่ายแล้ว" สำหรับโอน หรือรอเก็บเงินปลายทาง)

### สิ่งที่ frontend ทำ
- `src/services/order.js` → `payOrder(orderId)` → `PUT /api/orders/:orderId`
- body: `{ status: "Paid" }`

### สิ่งที่ backend ทำ
- `src/modules/order/order.controller.js` → ฟังก์ชัน `updateOrder`:
  1. **ใช้ MongoDB session + transaction**
     - transaction = ถ้าขั้นไหน fail กลับไปสถานะเดิมหมด (เหมือนไม่ได้ทำ)
  2. **ตรวจ orderId** → ถ้า format ไม่ถูก → 400: `"Invalid Order ID format!"`
  3. **หา order** → ถ้าไม่เจอ → 404: `"Order not found!"`
  4. **Pending → Paid** (เปลี่ยนสถานะ):
     - **หัก stock จริง** → `Product.findOneAndUpdate({ _id, quantity: { $gte: item.quantity } }, { $inc: { quantity: -item.quantity } })`
     - บรรทัดนี้หมายถึง: "หา product ที่มี quantity มากกว่าหรือเท่ากับที่สั่ง → แล้วหักลบออก"
     - ถ้าเจอ product ที่ quantity ไม่พอ (เช่น คนอื่นซื้อไปก่อน) → 400: `"Inventory deduction failed!..."` + rollback
  5. Response 200: `"Order updated successfully..."`

> **ทำไมต้องใช้ transaction?**
> เพราะมี 2 ขั้นตอนที่ต้องสำเร็จพร้อมกัน: (1) เปลี่ยน status order (2) หัก stock
> ถ้าหัก stock แล้วการเปลี่ยน status fail → stock จะหายไปเฉยๆ!
> Transaction ทำให้ทั้ง 2 ขั้นตอนเป็น "แพ็กเกจเดียว" → สำเร็จทั้งคู่ หรือไม่สำเร็จทั้งคู่

### Transaction คืออะไร — อุปมา

```
ปกติ (ไม่มี transaction):
    ขั้นตอนที่ 1: เปลี่ยน status เป็น Paid ✅
    ขั้นตอนที่ 2: หัก stock ❌ (เช่น DB ล่ม)
    → status เป็น Paid แต่ stock ไม่ได้หัก! = โกลาหล

มี transaction:
    START TRANSACTION
        ขั้นตอนที่ 1: เปลี่ยน status ✅
        ขั้นตอนที่ 2: หัก stock ❌
    ABORT (ROLLBACK) → status กลับไปเป็น Pending เหมือนเดิม
```

### ASCII Diagram

```
User กด "ยืนยันการชำระเงิน"
    ↓
PUT /api/orders/:orderId  body: { status: "Paid" }
    ↓
Backend: updateOrder controller
    ↓
START TRANSACTION
    ├─ หา order + เช็ค status → ต้องเป็น Pending
    ├─ เปลี่ยน status → "Paid"
    ├─ product.findOneAndUpdate({ $inc: { quantity: -item.quantity } })
    │  └─ ถ้า quantity ไม่พอ → ROLLBACK
    └─ COMMIT (สำเร็จทั้งคู่)
    ↓
Response 200 "Order updated"
```

---

## ⑦ ยกเลิกออเดอร์ (Cancel)

### สิ่งที่ user ทำ
- กด **"ยกเลิกออเดอร์"**

### สิ่งที่ frontend ทำ
- `src/services/order.js` → `cancelOrder(orderId)` → `PUT /api/orders/:orderId`
- body: `{ status: "Canceled" }`

### สิ่งที่ backend ทำ
- `src/modules/order/order.controller.js` → ฟังก์ชัน `updateOrder` (ตัวเดียวกับ Paid):

**กรณี Pending → Canceled:**
- แค่เปลี่ยน status เป็น "Canceled"
- **stock ไม่ต้องคืน** เพราะตอน Pending ยังไม่ได้หัก stock จริง
- (stock ถูกจองไว้ผ่าน `getGlobalUnitsReserved` ซึ่งดักไม่ให้คนอื่นซื้อเกิน
  พอ status กลายเป็น Canceled ตัว `getGlobalUnitsReserved` จะไม่นับตัวนี้อีก → ปล่อยอัตโนมัติ)

**กรณี Paid → Canceled:**
- เปลี่ยน status เป็น "Canceled"
- **คืน stock:** `$inc: { quantity: +item.quantity }` (บวกกลับเข้าไป)
- ใช้ transaction เช่นกัน

**กรณีเปลี่ยนไม่ได้:**
- Paid/Canceled → Pending → 400: `"Illegal state transition!..."`

### ASCII Diagram

```
User กด "ยกเลิกออเดอร์"
    ↓
PUT /api/orders/:orderId  body: { status: "Canceled" }
    ↓
Backend: updateOrder controller
    ↓
เช็ค status ปัจจุบัน
    ├─ Pending → Canceled: แค่เปลี่ยน status
    │   (stock ปล่อยอัตโนมัติผ่าน getGlobalUnitsReserved)
    ├─ Paid → Canceled: เปลี่ยน status + $inc quantity คืน stock
    └─ Paid/Canceled → Pending: ❌ error!
```

---

## สรุป State Machine ของ Order

```
                ┌──────────┐
                │  Pending  │  ← เพิ่งสร้าง, ยังไม่จ่าย
                └────┬─────┘
                    / \
                   /   \
                  /     \
                 ↓       ↓
           ┌────────┐ ┌──────────┐
           │  Paid   │ │ Canceled │
           └────┬────┘ └──────────┘
                │
                ↓
           ┌──────────┐
           │ Canceled  │  (คืน stock)
           └──────────┘
```

### กฎเหล็กของ State Machine

| จาก | → ไป | เกิดอะไรขึ้น |
|-----|------|------------|
| Pending | Paid | ✅ **หัก stock** (`$inc: -quantity`) |
| Pending | Canceled | ✅ แค่เปลี่ยน status (stock ปล่อยอัตโนมัติ) |
| Paid | Canceled | ✅ **คืน stock** (`$inc: +quantity`) |
| Paid | Pending | ❌ **ไม่ได้** |
| Canceled | Pending | ❌ **ไม่ได้** |
| Canceled | Paid | ❌ **ไม่ได้** |

---

## แผนภาพรวมทั้งหมด (Full Journey)

```
สมัคร              login               ดูสินค้า
 ①                  ②                   ③
Post /api/users   Post /api/users/   Get /api/products
                  login
  ↓                   ↓                   ↓
┌──────┐         ┌─────────┐        ┌────────────┐
│ User  │         │ JWT     │        │ Products   │
│ create│         │ cookie  │        │ (filtered) │
└──────┘         └─────────┘        └────────────┘
                                      ↓
                                  Add to Cart
                                      ④
                                  Post /api/carts
                                      ↓
                                ┌────────────┐
                                │ Cart (+stock│
                                │ check)     │
                                └────────────┘
                                      ↓
                                  Checkout
                                      ⑤
                                  Post /api/orders/
                                  checkout
                                      ↓
                                ┌────────────┐
                                │ Order       │
                                │ (Pending)   │
                                │ + clear cart│
                                └────────────┘
                                      ↓
                            ┌─────────┴─────────┐
                            ↓                   ↓
                          Paid (⑥)           Canceled (⑦)
                    PUT /api/orders/:id    PUT /api/orders/:id
                            ↓                   ↓
                    ┌────────────┐        ┌────────────┐
                    │ หัก stock   │        │ Pending →  │
                    │ transaction │        │ แค่เปลี่ยน  │
                    └────────────┘        │ Paid →    │
                                          │ คืน stock  │
                                          └────────────┘
```

---

## เชื่อมโยงกับไฟล์อื่น

| ไฟล์ | เนื้อหา |
|------|--------|
| `03-user-module.md` | อ่านโค้ด register + login แบบละเอียด |
| `04-product-category-module.md` | อ่านโค้ด product + category |
| `05-cart-stock-module.md` | อ่านโค้ด cart + stock check |
| `06-order-module.md` | อ่านโค้ด order + state machine |
| `09-glossary.md` | ศัพท์ที่ควรรู้ (JWT, bcrypt, transaction, etc.) |

---

> **จบแล้ว!** ตอนนี้คุณน่าจะเข้าใจเส้นทางทั้งหมด ตั้งแต่ user กดสมัคร → login → เลือกสินค้า → สั่งซื้อ → จ่าย → ได้ของ
> แต่ละขั้นตอน backend ทำอะไร ข้อมูลไปไว้ไหน และทำไมถึงต้องมีขั้นตอนต่างๆ
