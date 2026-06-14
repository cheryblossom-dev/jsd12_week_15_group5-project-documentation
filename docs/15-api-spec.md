# API Specification — ข้อกำหนด API ทั้งหมด

> รวม **ทุก endpoint** ของระบบ พร้อม Method, Auth, Request/Response ตัวอย่าง

---

## 📡 Base URL

| Environment | URL |
|-------------|-----|
| Local | `http://localhost:5000/api` |
| Production | `https://group5-ecommerce-backend-sprint3.onrender.com/api` |

---

## 🔐 Authentication Method

| Method | รายละเอียด |
|--------|-----------|
| **Cookie-based JWT** | หลังล็อกอิน Backend ส่ง `Set-Cookie: token=xxx; httpOnly; secure; sameSite` |
| **Frontend ส่ง credentials** | `credentials: "include"` ใน fetch (ส่ง cookie อัตโนมัติ) |

---

## 📋 สรุปทุก API

### 👤 Auth & Users

| Method | Endpoint | Auth | คำอธิบาย | Body |
|--------|----------|------|----------|------|
| POST | `/users` | ❌ | สมัครสมาชิก | `{ email, password, username, tel? }` |
| POST | `/users/login` | ❌ | เข้าสู่ระบบ | `{ email, password }` |
| POST | `/users/logout` | ❌ | ออกจากระบบ | — |
| GET | `/users/profile` | ✅ | ดูโปรไฟล์ตัวเอง | — |
| GET | `/users` | ✅ admin | ดูผู้ใช้ทั้งหมด | — |
| PUT | `/users/me` | ✅ | แก้ไขโปรไฟล์ | `{ username?, tel? }` |
| PUT | `/users/me/password` | ✅ | เปลี่ยนรหัสผ่าน | `{ currentPassword, newPassword }` |
| GET | `/users/me/addresses` | ✅ | ดูที่อยู่ทั้งหมด | — |
| POST | `/users/me/addresses` | ✅ | เพิ่มที่อยู่ | `{ label, recieveName, recieveAddress, recieveTel, isDefault }` |
| PUT | `/users/me/addresses/:id` | ✅ | แก้ไขที่อยู่ | `{ label?, recieveName?, recieveAddress?, recieveTel?, isDefault? }` |
| DELETE | `/users/me/addresses/:id` | ✅ | ลบที่อยู่ | — |
| PUT | `/users/:id` | ✅ admin | แก้ไขผู้ใช้ (admin) | `{ username?, role?, ... }` |
| DELETE | `/users/:id` | ✅ admin | ลบผู้ใช้ (admin) | — |

### 📦 Products

| Method | Endpoint | Auth | คำอธิบาย | Query Params |
|--------|----------|------|----------|-------------|
| GET | `/products` | ❌ | ดูสินค้าทั้งหมด | `?page=1&limit=8&categoryId=xxx&productname=keyword` |
| GET | `/products/:id` | ❌ | ดูสินค้าตาม ID | — |
| POST | `/products` | ✅ admin | สร้างสินค้า | `{ productname, price, quantity, categoryId, ... }` |
| PUT | `/products/:id` | ✅ admin | แก้ไขสินค้า | `{ productname?, price?, quantity?, ... }` |
| DELETE | `/products/:id` | ✅ admin | ลบสินค้า (soft delete) | — |

### 🏷️ Categories

| Method | Endpoint | Auth | คำอธิบาย |
|--------|----------|------|----------|
| GET | `/categories` | ❌ | ดูหมวดหมู่ทั้งหมด |
| POST | `/categories` | ❌ | สร้างหมวดหมู่ |
| PUT | `/categories/:id` | ❌ | แก้ไขหมวดหมู่ |
| DELETE | `/categories/:id` | ❌ | ลบหมวดหมู่ |

> ⚠️ **Bug**: Category routes (`POST`, `PUT`, `DELETE`) ไม่มี middleware `authUser` + `adminOnly` — ใครก็แก้ไขหมวดหมู่ได้

### 🛒 Cart

| Method | Endpoint | Auth | คำอธิบาย | Body/Query |
|--------|----------|------|----------|-----------|
| GET | `/carts` | ✅ | ดูตะกร้าของฉัน | — |
| POST | `/carts` | ✅ | เพิ่มสินค้าในตะกร้า | `{ productId, quantity }` |
| PUT | `/carts` | ✅ | อัปเดตจำนวนสินค้า | `{ productId, quantity }` (quantity=0 = ลบ) |
| DELETE | `/carts` | ✅ | เคลียร์ตะกร้าทั้งหมด | — |
| PATCH | `/carts/quantity/:productId` | ✅ | แก้ไขจำนวนสินค้าตาม productId | `{ quantity }` |
| POST | `/carts/edit` | ✅ | แก้ไขสินค้าในตะกร้า | `{ productId, quantity }` |
| POST | `/carts/remove` | ✅ | ลบสินค้าออกจากตะกร้า | `{ productId }` |
| POST | `/carts/clear` | ✅ | ล้างตะกร้าทั้งหมด | — |

### 📋 Orders

| Method | Endpoint | Auth | คำอธิบาย | Body |
|--------|----------|------|----------|------|
| POST | `/orders/checkout` | ✅ | สร้างคำสั่งซื้อ | `{ deliveryAddress, paymentMethod }` |
| GET | `/orders` | ✅ | ดูออเดอร์ของฉัน | — |
| GET | `/orders/:id` | ✅ | ดูออเดอร์ตาม ID | — |
| GET | `/orders/all` | ✅ admin | ดูออเดอร์ทั้งหมด (admin) | — |
| PUT | `/orders/:id` | ✅ (⚠️ bug: no adminOnly) | อัปเดตสถานะออเดอร์ | `{ status: "Paid" \| "Canceled" }` |

### 🛡️ Admin

| Method | Endpoint | Auth | คำอธิบาย |
|--------|----------|------|----------|
| GET | `/admin/stats` | ✅ admin | สถิติร้าน (ยอดขาย, จำนวนออเดอร์, สินค้า) |
| GET | `/admin/orders` | ✅ admin | ดูออเดอร์ทั้งหมด |
| GET | `/admin/products` | ✅ admin | ดูสินค้าทั้งหมด (admin view) |

---

## 🧪 Request/Response ตัวอย่าง

### POST /users — สมัครสมาชิก

```bash
curl -X POST http://localhost:5000/api/users \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@test.com",
    "password": "123456",
    "username": "ทดสอบ",
    "tel": "0812345678"
  }'
```

```json
// ✅ Response 201 Created
{
  "message": "User registered successfully",
  "data": {
    "email": "test@test.com",
    "username": "ทดสอบ",
    "tel": "0812345678",
    "role": "user"
  }
}

// ❌ Response 400 Bad Request (email ซ้ำ)
{
  "message": "Email already exists"
}

// ❌ Response 400 (กรอกข้อมูลไม่ครบ)
{
  "message": "User name, email, password, and all address fields are required"
}
```

### POST /users/login — เข้าสู่ระบบ

```bash
curl -X POST http://localhost:5000/api/users/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@admin.com",
    "password": "admin12345"
  }'
```

```json
// ✅ Response 200
{
  "message": "Login success",
  "data": {
    "email": "admin@admin.com",
    "role": "admin",
    "username": "Admin"
  }
}
// (ได้ Cookie: token=eyJhbGci... ใน Response Header)

// ❌ Response 401
{
  "message": "Invalid email or password"
}
```

### GET /products — ดูสินค้า (มี Pagination)

```bash
curl "http://localhost:5000/api/products?page=1&limit=3&categoryId=665a..."
```

```json
// ✅ Response 200
{
  "data": [
    {
      "_id": "665c...",
      "productname": "อกไก่ปั่น ข้าวกล้อง",
      "desc": "อกไก่สดปั่นเนียน...",
      "price": 89,
      "quantity": 50,
      "categoryId": {
        "_id": "665a...",
        "categoryname": "อกไก่ปั่น"
      },
      "imageUrl": "https://...",
      "tag": "Best Seller",
      "kcal": 420,
      "protein": "40g",
      "carbs": "30g",
      "fat": "5g"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 3,
    "totalProducts": 31,
    "totalPages": 11
  }
}
```

### POST /carts — เพิ่มสินค้าในตะกร้า (ต้องล็อกอิน)

```bash
curl -X POST http://localhost:5000/api/carts \
  -H "Content-Type: application/json" \
  -H "Cookie: token=eyJhbGci..." \
  -d '{
    "productId": "665c...",
    "quantity": 2
  }'
```

```json
// ✅ Response 200
{
  "message": "Cart updated",
  "data": {
    "items": [
      {
        "productId": {
          "_id": "665c...",
          "productname": "อกไก่ปั่น ข้าวกล้อง",
          "price": 89,
          "quantity": 50
        },
        "quantity": 2,
        "price": 89
      }
    ]
  }
}

// ❌ Response 400 (สินค้าหมด)
{
  "message": "Insufficient stock"
}

// ❌ Response 401 (ไม่ได้ล็อกอิน)
{
  "message": "Authentication required"
}
```

### POST /orders/checkout — สร้างออเดอร์

```bash
curl -X POST http://localhost:5000/api/orders/checkout \
  -H "Content-Type: application/json" \
  -H "Cookie: token=eyJhbGci..." \
  -d '{
    "deliveryAddress": {
      "label": "บ้าน",
      "recieveName": "สมชาย",
      "recieveAddress": "123/45 ถ.สุขุมวิท",
      "recieveTel": "0812345678",
      "isDefault": true
    },
    "paymentMethod": "Bank transfer"
  }'
```

```json
// ✅ Response 201
{
  "message": "Order created successfully",
  "data": {
    "_id": "665d...",
    "total": 208,
    "shippingFee": 30,
    "subtotal": 178,
    "status": "Pending",
    "paymentMethod": "Bank transfer",
    "items": [
      {
        "productId": "665c...",
        "productname": "อกไก่ปั่น ข้าวกล้อง",
        "quantity": 2,
        "price": 89
      }
    ]
  }
}

// ❌ Response 400 (ตะกร้าว่าง)
{
  "message": "Cart is empty"
}
```

### GET /admin/stats — สถิติร้าน (admin)

```bash
curl http://localhost:5000/api/admin/stats \
  -H "Cookie: token=eyJhbGci..."
```

```json
// ✅ Response 200
{
  "totalOrders": 48,
  "totalRevenue": 12450,
  "totalProducts": 20,
  "totalUsers": 10
}
```

---

## 📊 Status Code สรุป

| Code | ความหมาย | เกิดเมื่อ |
|------|----------|---------|
| 200 | ✅ OK | Request สำเร็จ |
| 201 | ✅ Created | สร้างข้อมูลสำเร็จ (register, create order) |
| 400 | ❌ Bad Request | ส่งข้อมูลไม่ถูกต้อง / ขาด field |
| 401 | ❌ Unauthorized | ยังไม่ล็อกอิน หรือ token หมดอายุ |
| 403 | ❌ Forbidden | ไม่ใช่ admin แต่พยายามเข้า admin route |
| 404 | ❌ Not Found | หา resource ไม่เจอ (ID ผิด) |
| 429 | ⏱️ Too Many Requests | ส่ง request ถี่เกินไป (>100 ครั้ง/15 นาที) |
| 500 | 💥 Internal Server Error | Server error (backend พัง) |

---

## ⚠️ Known Issues / Bugs

| # | Issue | รายละเอียด |
|---|-------|-----------|
| 1 | ❌ Category routes **NO AUTH** | `POST /categories`, `PUT /categories/:id`, `DELETE /categories/:id` — ไม่มี `authUser` + `adminOnly` middleware เลย ทำให้ใครก็แก้ไขหมวดหมู่ได้ (bug) |
| 2 | ❌ `PUT /orders/:id` **NO adminOnly** | อัปเดตออเดอร์ไม่มี guard `adminOnly` ทำให้ user ทั่วไปสามารถอัปเดตสถานะออเดอร์ได้ (bug) |
| 3 | 🗑️ `DELETE /products/:id` **soft delete** | การลบสินค้าไม่ได้ลบจริงจาก DB แต่ตั้งค่า `isActive = false` แทน |
