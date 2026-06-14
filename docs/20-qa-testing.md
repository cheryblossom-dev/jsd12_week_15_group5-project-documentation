---
title: '🧪 คู่มือทดสอบระบบ (QA Test)'
description: 'คู่มือทดสอบ API แบบละเอียด — ทุก endpoint, error message, และ test scenario ที่ตรงกับ source code จริง'
---

# 🧪 คู่มือทดสอบระบบ (QA Test)

> เอกสารนี้รวบรวม **Test Scenarios** สำหรับทดสอบ API ทุก endpoint ของระบบ E-Commerce Backend  
> **ข้อมูลทั้งหมดอ้างอิงจาก source code จริง** — error message, status code, response structure ทุกอย่าง verified

---

## สารบัญ

- [Quick Reference — Error Messages](#quick-reference--error-messages)
  - [Auth](#auth)
  - [User](#user)
  - [Product & Category](#product--category)
  - [Cart](#cart)
  - [Order](#order)
  - [Admin](#admin)
  - [Global Error Handler](#global-error-handler)
- [Test Scenarios](#test-scenarios)
  - [1. Authentication](#1-authentication)
  - [2. User Profile & Address](#2-user-profile--address)
  - [3. Products & Categories](#3-products--categories)
  - [4. Cart](#4-cart)
  - [5. Order](#5-order)
  - [6. Admin](#6-admin)

---

## Quick Reference — Error Messages

### Auth

| Condition | Method | Endpoint | Status | Message |
|---|---|---|---|---|
| ไม่ส่ง email หรือ password | POST | `/api/users/login` | `400` | `"Email and Password is required!"` |
| Email ไม่มีในระบบ | POST | `/api/users/login` | `401` | `"Email '${email}' not found!"` |
| Password ผิด | POST | `/api/users/login` | `401` | `"Wrong password!"` |
| Login สำเร็จ | POST | `/api/users/login` | `200` | `"Login success."` |
| ไม่ส่ง required fields (username, email, password, address) | POST | `/api/users` | `400` | `"User name, email, password, and all address fields are required"` |
| Email ซ้ำ | POST | `/api/users` | `400` | `"Email is already registered!"` |
| ไม่มี token | GET | `/api/users/profile` | `401` | `"No token found, access denied!"` |
| Token หมดอายุ/ไม่ถูกต้อง | GET | `/api/users/profile` | `401` | `"Session expire or invalid token!"` |
| Token ไม่มี userId | GET | `/api/users/profile` | `401` | `"Unauthorized: invalid or missing token structure!"` |
| User ถูกลบใน DB | GET | `/api/users/profile` | `401` | `"User not found!"` |
| Authenticate สำเร็จ | GET | `/api/users/profile` | `200` | `"Authentication successful."` |
| Logout | POST | `/api/users/logout` | `200` | `"Logged out successfully."` |

### User

| Condition | Method | Endpoint | Status | Message |
|---|---|---|---|---|
| ไม่ส่ง currentPassword หรือ newPassword | PUT | `/api/users/me/password` | `400` | `"Current password and new password are required!"` |
| Password ปัจจุบันผิด | PUT | `/api/users/me/password` | `400` | `"รหัสผ่านปัจจุบันไม่ถูกต้อง"` |
| เปลี่ยน password สำเร็จ | PUT | `/api/users/me/password` | `200` | `"เปลี่ยนรหัสผ่านสำเร็จ"` |
| Update profile สำเร็จ | PUT | `/api/users/me` | `200` | `"Profile updated successfully!"` |
| ไม่ส่ง required fields (add address) | POST | `/api/users/me/addresses` | `400` | `"Label, Recieve name, Recieve address, Recieve Tel are all required!"` |
| Body ว่าง (update address) | PUT | `/api/users/me/addresses/:addressId` | `400` | `"At least one field is required to update!"` (มี `debug` object) |
| Delete address สำเร็จ | DELETE | `/api/users/me/addresses/:addressId` | `200` | `"Address ${label} deleted successfully"` |
| Token ไม่มี userId | - | - | `400` | `"No user identified token!"` |
| User ไม่มีใน DB | - | - | `404` | `"User account not found!"` |

### Product & Category

| Condition | Method | Endpoint | Status | Message |
|---|---|---|---|---|
| ไม่ส่ง productname/price/categoryId | POST | `/api/products` | `400` | `"Productname, Price, Category ID is required!"` |
| productname ซ้ำ | POST | `/api/products` | `400` | `"Key productname already exists"` |
| ID format ผิด (CastError) | GET/PUT/DELETE | `/api/products/:id` | `400` | `"The provided ID format '${value}' is invalid!"` |
| Product ไม่เจอ | GET/PUT/DELETE | `/api/products/:id` | `404` | `"Product id ${id} not found!"` |
| Soft delete สำเร็จ | DELETE | `/api/products/:id` | `200` | `"Product ${productname} deactivated"` |
| ไม่มี category | GET | `/api/categories` | `200` | `"No categories found"` (data: []) |
| ไม่ส่ง categoryname | POST | `/api/categories` | `400` | `"Category name is required!"` |
| Category ไม่เจอ | GET/PUT/DELETE | `/api/categories/:id` | `404` | `"Category id ${id} not found!"` |
| Delete category สำเร็จ | DELETE | `/api/categories/:id` | `200` | `"Category ${categoryname} deleted"` |

### Cart

| Condition | Method | Endpoint | Status | Message |
|---|---|---|---|---|
| ไม่ส่ง productId | POST | `/api/carts` | `400` | `"Product ID is required!"` |
| quantity ไม่ใช่ positive integer | POST | `/api/carts` | `400` | `"Quantity must be a positive integer"` |
| Product ไม่มีหรือ inactive | POST | `/api/carts` | `404` | `"Product not found or inactive!"` |
| Stock ไม่พอ (addToCart) | POST | `/api/carts` | `400` | `"Cannot add to cart. Only ${Math.max(0, realAvailableStock)} units are available (others are locked in user carts)."` |
| productId format ผิด | PATCH | `/api/carts/quantity/:productId` | `400` | `"Invalid Product ID format!"` |
| delta = 0 | PATCH | `/api/carts/quantity/:productId` | `400` | `"Quantity modification must be a non-zero integer"` |
| ลดของที่ไม่มีใน cart (delta negative) | PATCH | `/api/carts/quantity/:productId` | `400` | `"Cannot reduce item quantity; item is not in cart!"` |
| target quantity < 0 | PATCH | `/api/carts/quantity/:productId` | `400` | `"Quantity cannot be less than 0"` |
| Stock ไม่พอ (delta) | PATCH | `/api/carts/quantity/:productId` | `400` | `"Not enough stock available. Only ${Math.max(0, realAvailableStock)} additional units left."` |
| ไม่ส่ง productId หรือ quantity | PUT | `/api/carts` | `400` | `"Product ID and quantity are required!"` |
| quantity < 0 (editCartItem) | PUT | `/api/carts` | `400` | `"Quantity must be higher than or equal to zero!"` |
| Stock ไม่พอ (editCartItem) | PUT | `/api/carts` | `400` | `"Cannot update quantity. Only ${Math.max(0, realAvailableStock + currentInCart)} units total can be allocated to your cart."` |
| ไม่เจอ cart (editCartItem) | PUT | `/api/carts` | `404` | `"Cart not found"` |
| ไม่เจอ cart (removeCartItem) | POST | `/api/carts/remove` | `404` | `"Cart not found!"` |
| Cart ว่าง (getCart) | GET | `/api/carts` | `200` | `"Cart is empty!"` (items: []) |

### Order

| Condition | Method | Endpoint | Status | Message |
|---|---|---|---|---|
| ไม่ส่ง paymentMethod | POST | `/api/orders/checkout` | `400` | `"Payment method is required!"` |
| ไม่มี address | POST | `/api/orders/checkout` | `400` | `"No delivery address profiles found on your account! Please configure an address before checking out."` |
| Cart ว่าง | POST | `/api/orders/checkout` | `400` | `"Cannot place order, your cart is empty!"` |
| Product ไม่มีหรือ inactive | POST | `/api/orders/checkout` | `404` | `"Product '${item.name}' is no longer available."` |
| Stock ไม่พอ (checkout) | POST | `/api/orders/checkout` | `400` | `"Stock reservation failed for '${product.productname}'. Only ${Math.max(0, realAvailableStock)} units remain available."` |
| ID format ผิด | GET/PUT | `/api/orders/:orderId` | `400` | `"Invalid Order ID format!"` |
| Order ไม่เจอ | GET/PUT | `/api/orders/:orderId` | `404` | `"Order not found!"` |
| Paid/Canceled → Pending | PUT | `/api/orders/:orderId` | `400` | `"Illegal state transition! Cannot revert an order back to Pending from '${previousStatus}'."` |
| Stock ขาดตอน Paid (Pending→Paid) | PUT | `/api/orders/:orderId` | `400` | `"Inventory deduction failed! Not enough stock left for product: '${item.productname}'."` |

### Admin

| Condition | Method | Endpoint | Status | Message |
|---|---|---|---|---|
| role ไม่ใช่ admin | GET | `/api/admin/stats` | `403` | `"Admin access required!"` |
| ไม่มี token | GET | `/api/admin/stats` | `401` | `"No token found, access denied!"` |

### Global Error Handler

| Error Type | Status | Message Pattern |
|---|---|---|
| `CastError` (invalid ObjectId) | `400` | `"The provided ID format '${err.value}' is invalid!"` |
| `ValidationError` (schema validation) | `400` | รวม messages ของทุก field เช่น `"username is required, email is required"` |
| Duplicate key (MongoDB 11000) | `400` | `"Key ${fieldName} already exists"` |
| Other/unhandled | `500` | `"Internal Server Error!"` หรือ `err.message` |

---

## Test Scenarios

### 1. Authentication

---

#### TC-AUTH-01: Register User สำเร็จ

**Steps:**
1. ส่ง `POST /api/users`
2. Body:
```json
{
  "username": "สมชาย test",
  "email": "somchai@test.com",
  "password": "password123",
  "tel": "081-111-1111",
  "address": [
    {
      "label": "บ้าน",
      "recieveName": "สมชาย",
      "recieveAddress": "123/4 สุขุมวิท กรุงเทพฯ",
      "recieveTel": "081-111-1111",
      "isDefault": true
    }
  ]
}
```

**Expected Result:**
- Status: `201 Created`
- Response: `{ "success": true, "data": { ... } }` (ไม่มี password)
- User ถูกสร้างใน DB

---

#### TC-AUTH-02: Register — ไม่ส่ง required fields

**Steps:**
1. ส่ง `POST /api/users`
2. Body: `{ "email": "test@test.com" }` (ไม่มี username, password, address)

**Expected Result:**
- Status: `400 Bad Request`
- Response: `{ "success": false, "message": "User name, email, password, and all address fields are required" }`

---

#### TC-AUTH-03: Register — Email ซ้ำ

**Steps:**
1. ส่ง `POST /api/users` ด้วย email ที่มีอยู่แล้ว (เช่น `admin@admin.com`)

**Expected Result:**
- Status: `400 Bad Request`
- Response: `{ "success": false, "message": "Email is already registered!" }`

---

#### TC-AUTH-04: Login สำเร็จ

**Steps:**
1. ส่ง `POST /api/users/login`
2. Body:
```json
{
  "email": "admin@admin.com",
  "password": "admin12345"
}
```

**Expected Result:**
- Status: `200 OK`
- Response: `{ "success": true, "message": "Login success.", "data": { "_id": "...", "username": "admin", "email": "admin@admin.com", "tel": "090-000-0000", "role": "admin" } }`
- Cookie `accessToken` ถูก set:
  - `httpOnly: true`
  - `secure: true` (production) / `false` (dev)
  - `sameSite: "none"` (production) / `"lax"` (dev)
  - `maxAge: 3600000` (1 ชม.)

---

#### TC-AUTH-05: Login — ไม่ส่ง email หรือ password

**Steps:**
1. ส่ง `POST /api/users/login`
2. Body: `{ "email": "admin@admin.com" }` (ไม่มี password)

**Expected Result:**
- Status: `400 Bad Request`
- Response: `{ "success": false, "message": "Email and Password is required!" }`

---

#### TC-AUTH-06: Login — Email ไม่มีในระบบ

**Steps:**
1. ส่ง `POST /api/users/login`
2. Body: `{ "email": "noone@test.com", "password": "xxx" }`

**Expected Result:**
- Status: `401 Unauthorized`
- Response: `{ "success": false, "message": "Email 'noone@test.com' not found!" }`

---

#### TC-AUTH-07: Login — Password ผิด

**Steps:**
1. ส่ง `POST /api/users/login`
2. Body: `{ "email": "admin@admin.com", "password": "wrongpass" }`

**Expected Result:**
- Status: `401 Unauthorized`
- Response: `{ "success": false, "message": "Wrong password!" }`

---

#### TC-AUTH-08: Get Profile — ไม่มี Token

**Steps:**
1. ส่ง `GET /api/users/profile`
2. **ไม่ส่ง** Cookie

**Expected Result:**
- Status: `401 Unauthorized`
- Response: `{ "success": false, "message": "No token found, access denied!" }`

---

#### TC-AUTH-09: Get Profile — Token หมดอายุ

**Steps:**
1. Login เพื่อ get token
2. รอ 1 ชม. หรือใช้ token ที่ expired
3. ส่ง `GET /api/users/profile` ด้วย cookie `accessToken` ที่หมดอายุ

**Expected Result:**
- Status: `401 Unauthorized`
- Response: `{ "success": false, "message": "Session expire or invalid token!" }`

---

#### TC-AUTH-10: Get Profile — สำเร็จ

**Steps:**
1. Login ก่อน
2. ส่ง `GET /api/users/profile` พร้อม cookie `accessToken`

**Expected Result:**
- Status: `200 OK`
- Response:
```json
{
  "success": true,
  "message": "Authentication successful.",
  "data": {
    "_id": "...",
    "username": "admin",
    "email": "admin@admin.com",
    "tel": "090-000-0000",
    "role": "admin"
  }
}
```

---

#### TC-AUTH-11: Logout

**Steps:**
1. Login ก่อน
2. ส่ง `POST /api/users/logout`

**Expected Result:**
- Status: `200 OK`
- Response: `{ "success": true, "message": "Logged out successfully." }`
- Cookie `accessToken` ถูก clear (secure: true, sameSite: "none")

---

### 2. User Profile & Address

---

#### TC-USER-01: Update Profile (username, tel)

**Steps:**
1. Login user
2. ส่ง `PUT /api/users/me`
3. Body: `{ "username": "สมชาย updated", "tel": "082-222-2222" }`

**Expected Result:**
- Status: `200 OK`
- Response: `"Profile updated successfully!"`
- `data` มี username และ tel ที่อัพเดท

---

#### TC-USER-02: Update Profile — User ไม่มีใน DB

**Steps:**
1. ใช้ token ที่ userId มีอยู่ใน JWT แต่ user ถูกลบจาก DB แล้ว
2. ส่ง `PUT /api/users/me`

**Expected Result:**
- Status: `404 Not Found`
- Response: `"User not found!"`

---

#### TC-USER-03: Change Password สำเร็จ

**Steps:**
1. Login user (password ปัจจุบัน: `password123`)
2. ส่ง `PUT /api/users/me/password`
3. Body: `{ "currentPassword": "password123", "newPassword": "newpass1234" }`

**Expected Result:**
- Status: `200 OK`
- Response: `{ "success": true, "message": "เปลี่ยนรหัสผ่านสำเร็จ" }`

---

#### TC-USER-04: Change Password — ไม่ส่ง required fields

**Steps:**
1. ส่ง `PUT /api/users/me/password`
2. Body: `{ "currentPassword": "xxx" }` (ไม่มี newPassword)

**Expected Result:**
- Status: `400 Bad Request`
- Response: `"Current password and new password are required!"`

---

#### TC-USER-05: Change Password — Password ปัจจุบันผิด

**Steps:**
1. Login user
2. ส่ง `PUT /api/users/me/password`
3. Body: `{ "currentPassword": "wrongpass", "newPassword": "newpass1234" }`

**Expected Result:**
- Status: `400 Bad Request`
- Response: `{ "success": false, "message": "รหัสผ่านปัจจุบันไม่ถูกต้อง" }`

---

#### TC-USER-06: Add Address — สำเร็จ

**Steps:**
1. Login user
2. ส่ง `POST /api/users/me/addresses`
3. Body:
```json
{
  "label": "ที่ทำงาน",
  "recieveName": "สมชาย",
  "recieveAddress": "567/8 สีลม กรุงเทพฯ",
  "recieveTel": "083-333-3333",
  "isDefault": false
}
```

**Expected Result:**
- Status: `201 Created`
- Response: `"New address added successfully!"`
- `data` เป็น array ของ addresses ทั้งหมด (รวมอันใหม่)

---

#### TC-USER-07: Add Address — ไม่ส่ง required fields

**Steps:**
1. ส่ง `POST /api/users/me/addresses`
2. Body: `{ "label": "ที่ทำงาน" }` (ขาด recieveName, recieveAddress, recieveTel)

**Expected Result:**
- Status: `400 Bad Request`
- Response: `"Label, Recieve name, Recieve address, Recieve Tel are all required!"`

---

#### TC-USER-08: Update Address — Body ว่าง

**Steps:**
1. Login user
2. ส่ง `PUT /api/users/me/addresses/:addressId`
3. Body: `{}`

**Expected Result:**
- Status: `400 Bad Request`
- Response: `"At least one field is required to update!"`
- Response มี object `debug` ที่มี `body` และ `contentType`

---

#### TC-USER-09: Delete Address

**Steps:**
1. Login user
2. ส่ง `DELETE /api/users/me/addresses/:addressId`

**Expected Result:**
- Status: `200 OK`
- Response: `"Address ${label} deleted successfully"`

---

### 3. Products & Categories

---

#### TC-PROD-01: Get Products (Public)

**Steps:**
1. ส่ง `GET /api/products`
2. ไม่ต้องมี token

**Expected Result:**
- Status: `200 OK`
- Response มี `success`, `count`, `pagination`, `data`
- Filter เฉพาะ `isActive: true`
- Default pagination: page=1, limit=8

---

#### TC-PROD-02: Get Products — Query Params

**Steps:**
1. ส่ง `GET /api/products?productname=ไก่&sort=price_asc&page=2&limit=5&categoryId=xxx`

**Expected Result:**
- `productname` = regex search (case-insensitive)
- `sort=price_asc` → sort by price ascending
- `sort=price_dsc` → sort by price descending
- `pagination.currentPage`, `pagination.totalPages`

---

#### TC-PROD-03: Get Single Product (Active)

**Steps:**
1. ส่ง `GET /api/products/:id`

**Expected Result:**
- Status: `200 OK`
- Response: `{ "success": true, "data": { ... } }`
- API ใช้ `findOne({ _id: id, isActive: true })` — ถ้า product ถูก soft delete จะหาไม่เจอ

---

#### TC-PROD-04: Get Product — ไม่เจอ

**Steps:**
1. ส่ง `GET /api/products/507f1f77bcf86cd799439011` (ID ที่ไม่มีอยู่จริง)

**Expected Result:**
- Status: `404 Not Found`
- Response: `"Product id 507f1f77bcf86cd799439011 not found!"`

---

#### TC-PROD-05: Get Product — ID Format ผิด

**Steps:**
1. ส่ง `GET /api/products/abc123`

**Expected Result:**
- Status: `400 Bad Request`
- Response: `"The provided ID format 'abc123' is invalid!"`

---

#### TC-PROD-06: Create Product (Admin)

**Steps:**
1. Login admin
2. ส่ง `POST /api/products`
3. Body:
```json
{
  "productname": "ข้าวผัดกระเพราหมูกรอบ",
  "price": 65,
  "categoryId": "<valid_category_id>",
  "quantity": 100
}
```

**Expected Result:**
- Status: `201 Created`
- ถ้าไม่ส่ง `quantity` → default `1`
- `productname` ต้อง unique

---

#### TC-PROD-07: Create Product — ไม่ส่ง required fields

**Steps:**
1. Login admin
2. ส่ง `POST /api/products`
3. Body: `{ "price": 50 }` (ไม่มี productname, categoryId)

**Expected Result:**
- Status: `400 Bad Request`
- Response: `"Productname, Price, Category ID is required!"`

---

#### TC-PROD-08: Create Product — productname ซ้ำ

**Steps:**
1. Login admin
2. ส่ง `POST /api/products` ด้วย `productname` ที่มีอยู่แล้ว

**Expected Result:**
- Status: `400 Bad Request`
- Response: `"Key productname already exists"`

---

#### TC-PROD-09: Update Product (Admin)

**Steps:**
1. Login admin
2. ส่ง `PUT /api/products/:id`
3. Body: `{ "price": 70, "quantity": 50 }`

**Expected Result:**
- Status: `200 OK`
- ถ้าส่ง `quantity: null` → กลายเป็น `1` (ใน controller: `quantity === null ? 1 : quantity`)

---

#### TC-PROD-10: Soft Delete Product

**Steps:**
1. Login admin
2. ส่ง `DELETE /api/products/:id`

**Expected Result:**
- Status: `200 OK`
- Response: `"Product ${productname} deactivated"`
- `isActive` เปลี่ยนเป็น `false`
- Product จะไม่แสดงใน `GET /api/products` (public)

---

#### TC-PROD-11: Get Categories

**Steps:**
1. ส่ง `GET /api/categories`

**Expected Result:**
- Status: `200 OK`
- Response: `{ "success": true, "data": [...] }`
- ถ้าไม่มี categories → status `200`, `"No categories found"`, `data: []`

---

#### TC-PROD-12: Create Category (ไม่มี auth)

**Steps:**
1. ส่ง `POST /api/categories` (ไม่ต้องมี token)
2. Body: `{ "categoryname": "เครื่องดื่ม" }`

**Expected Result:**
- Status: `201 Created`
- **Bug note:** ควรมี `adminOnly` middleware แต่ code ไม่ได้ใส่ — ทุกคนสร้าง category ได้

---

### 4. Cart

> Cart ทุก endpoint ต้อง login ก่อน (ใช้ `authUser` middleware)

---

#### TC-CART-01: Add to Cart — สำเร็จ

**Steps:**
1. Login user
2. ส่ง `POST /api/carts`
3. Body:
```json
{
  "productId": "<valid_product_id>",
  "quantity": 2
}
```

**Expected Result:**
- Status: `200 OK`
- Response: `"Item added to cart successfully!"`
- `data.items` มี item ที่เพิ่งเพิ่ม
- ถ้า item ซ้ำ → quantity รวมกัน

---

#### TC-CART-02: Add to Cart — ไม่ส่ง productId

**Steps:**
1. ส่ง `POST /api/carts`
2. Body: `{}`

**Expected Result:**
- Status: `400 Bad Request`
- Response: `"Product ID is required!"`

---

#### TC-CART-03: Add to Cart — quantity ไม่ใช่ positive integer

**Steps:**
1. ส่ง `POST /api/carts`
2. Body: `{ "productId": "...", "quantity": -1 }`

**Expected Result:**
- Status: `400 Bad Request`
- Response: `"Quantity must be a positive integer"`

---

#### TC-CART-04: Add to Cart — Product ไม่มีหรือ inactive

**Steps:**
1. ส่ง `POST /api/carts`
2. Body: `{ "productId": "507f1f77bcf86cd799439011" }`

**Expected Result:**
- Status: `404 Not Found`
- Response: `"Product not found or inactive!"`

---

#### TC-CART-05: Add to Cart — Stock ไม่พอ

**Steps:**
1. เลือก product ที่มี quantity น้อย (เช่น 1)
2. ส่ง `POST /api/carts`
3. Body: `{ "productId": "...", "quantity": 999 }`

**Expected Result:**
- Status: `400 Bad Request`
- Response: `"Cannot add to cart. Only ${n} units are available (others are locked in user carts)."`

---

#### TC-CART-06: Add to Cart — ไม่ส่ง quantity (ใช้ default)

**Steps:**
1. ส่ง `POST /api/carts`
2. Body: `{ "productId": "..." }` (ไม่มี quantity)

**Expected Result:**
- Status: `200 OK`
- quantity = 1 (default จาก destructuring `const { productId, quantity = 1 } = req.body`)

---

#### TC-CART-07: Update Quantity (Delta) — PATCH

**Steps:**
1. Login user (มี item ใน cart)
2. ส่ง `PATCH /api/carts/quantity/:productId`
3. Body: `{ "quantity": 1 }` (เพิ่ม 1)

**Expected Result:**
- Status: `200 OK`
- Response: `"Cart updated successfully!"`
- `data.items` มี items ที่อัพเดท
- ส่ง `{ "quantity": -1 }` → ลด quantity ลง 1

---

#### TC-CART-08: Update Quantity Delta — quantity = 0

**Steps:**
1. ส่ง `PATCH /api/carts/quantity/:productId`
2. Body: `{ "quantity": 0 }`

**Expected Result:**
- Status: `400 Bad Request`
- Response: `"Quantity modification must be a non-zero integer"`

---

#### TC-CART-09: Update Quantity Delta — ลดของที่ไม่มีใน cart

**Steps:**
1. ส่ง `PATCH /api/carts/quantity/:productId`
2. Body: `{ "quantity": -1 }`
3. มี productId ที่ไม่มีใน cart

**Expected Result:**
- Status: `400 Bad Request`
- Response: `"Cannot reduce item quantity; item is not in cart!"`

---

#### TC-CART-10: Update Quantity Delta — target < 0

**Steps:**
1. มี item ใน cart quantity = 1
2. ส่ง `PATCH /api/carts/quantity/:productId`
3. Body: `{ "quantity": -2 }`

**Expected Result:**
- Status: `400 Bad Request`
- Response: `"Quantity cannot be less than 0"`

---

#### TC-CART-11: Edit Cart Item (Absolute) — PUT

**Steps:**
1. Login user
2. ส่ง `PUT /api/carts`
3. Body:
```json
{
  "productId": "<product_id>",
  "quantity": 5
}
```

**Expected Result:**
- Status: `200 OK`
- Response: `"Cart item updated successfully"`
- quantity ถูก set เป็น 5 (absolute)

---

#### TC-CART-12: Edit Cart Item — ไม่ส่ง productId หรือ quantity

**Steps:**
1. ส่ง `PUT /api/carts`
2. Body: `{ "productId": "..." }` (ไม่มี quantity)

**Expected Result:**
- Status: `400 Bad Request`
- Response: `"Product ID and quantity are required!"`

---

#### TC-CART-13: Edit Cart Item — quantity < 0

**Steps:**
1. ส่ง `PUT /api/carts`
2. Body: `{ "productId": "...", "quantity": -1 }`

**Expected Result:**
- Status: `400 Bad Request`
- Response: `"Quantity must be higher than or equal to zero!"`

---

#### TC-CART-14: Edit Cart Item — quantity = 0 (Remove)

**Steps:**
1. Login user (มี item ใน cart)
2. ส่ง `PUT /api/carts`
3. Body: `{ "productId": "...", "quantity": 0 }`

**Expected Result:**
- Status: `200 OK`
- Item ถูกลบออกจาก `items` array
- Response: `"Cart item updated successfully"`

---

#### TC-CART-15: Edit Cart Item — Product ไม่มี

**Steps:**
1. ส่ง `PUT /api/carts`
2. Body: `{ "productId": "507f1f77bcf86cd799439011", "quantity": 1 }`

**Expected Result:**
- Status: `404 Not Found`
- Response: `"Product not found or inactive!"`

---

#### TC-CART-16: Remove Item from Cart

**Steps:**
1. Login user
2. ส่ง `POST /api/carts/remove`
3. Body: `{ "productId": "<product_id>" }`

**Expected Result:**
- Status: `200 OK`
- Response: `"Item removed from cart successfully"`

---

#### TC-CART-17: Clear Cart — DELETE

**Steps:**
1. Login user
2. ส่ง `DELETE /api/carts`

**Expected Result:**
- Status: `200 OK`
- Response: `"Cart cleared!"`
- `data.items` เป็น []

---

#### TC-CART-18: Get Cart — Cart ว่าง

**Steps:**
1. Login user (cart ว่าง)
2. ส่ง `GET /api/carts`

**Expected Result:**
- Status: `200 OK`
- Response: `"Cart is empty!"`
- `data.items` เป็น []

---

#### TC-CART-19: Get Cart — มีสินค้า

**Steps:**
1. Login user (มี item ใน cart)
2. ส่ง `GET /api/carts`

**Expected Result:**
- Status: `200 OK`
- Response: `"Cart fetched successfully"`
- `data.items` มี items (populated with productId)

---

### 5. Order

---

#### TC-ORDER-01: Checkout — สำเร็จ (Cash on Delivery)

**Steps:**
1. Login user (มี item ใน cart และมี address)
2. ส่ง `POST /api/orders/checkout`
3. Body: `{ "paymentMethod": "Cash on Delivery" }`
4. (ไม่ส่ง addressId → ใช้ default address หรือ address แรก)

**Expected Result:**
- Status: `201 Created`
- Response: `"Order placed successfully! Used address profile: '${label}'."`
- `data` มี:
  - `items` (snapshot: productId, productname, price, quantity)
  - `deliveryAddress` (snapshot จาก address ขณะนั้น)
  - `subtotal`, `shippingFee: 30`, `total` (= subtotal + 30)
  - `paymentMethod: "Cash on Delivery"`
  - `status: "Pending"`
- Cart ถูกล้าง (items = [])

---

#### TC-ORDER-02: Checkout — ไม่ส่ง paymentMethod

**Steps:**
1. ส่ง `POST /api/orders/checkout`
2. Body: `{}`

**Expected Result:**
- Status: `400 Bad Request`
- Response: `"Payment method is required!"`

---

#### TC-ORDER-03: Checkout — ไม่มี Address

**Steps:**
1. Login user (user ที่ไม่มี address)
2. ส่ง `POST /api/orders/checkout`
3. Body: `{ "paymentMethod": "Cash on Delivery" }`

**Expected Result:**
- Status: `400 Bad Request`
- Response: `"No delivery address profiles found on your account! Please configure an address before checking out."`

---

#### TC-ORDER-04: Checkout — Cart ว่าง

**Steps:**
1. Login user (cart ว่าง)
2. ส่ง `POST /api/orders/checkout`
3. Body: `{ "paymentMethod": "Cash on Delivery" }`

**Expected Result:**
- Status: `400 Bad Request`
- Response: `"Cannot place order, your cart is empty!"`

---

#### TC-ORDER-05: Checkout — Product Inactive

**Steps:**
1. มี item ใน cart ที่ถูก admin soft delete (`isActive: false`)
2. ส่ง `POST /api/orders/checkout`

**Expected Result:**
- Status: `404 Not Found`
- Response: `"Product '${name}' is no longer available."`

---

#### TC-ORDER-06: Checkout — Stock ไม่พอ

**Steps:**
1. มี item ใน cart quantity > stock ที่เหลือจริง
2. ส่ง `POST /api/orders/checkout`

**Expected Result:**
- Status: `400 Bad Request`
- Response: `"Stock reservation failed for '${name}'. Only ${n} units remain available."`

---

#### TC-ORDER-07: Checkout — Bank Transfer

**Steps:**
1. Login user (มี item และ address)
2. ส่ง `POST /api/orders/checkout`
3. Body: `{ "paymentMethod": "Bank transfer" }`

**Expected Result:**
- Status: `201 Created`
- `paymentMethod` ใน response = `"Bank transfer"`

---

#### TC-ORDER-08: Get My Orders

**Steps:**
1. Login user
2. ส่ง `GET /api/orders`

**Expected Result:**
- Status: `200 OK`
- Response: `"Your orders fetched successfully."`
- `data` เป็น array ของ orders ของ user นั้น (sort by `createdAt` desc)

---

#### TC-ORDER-09: Get Order — ID format ผิด

**Steps:**
1. ส่ง `GET /api/orders/abc123`

**Expected Result:**
- Status: `400 Bad Request`
- Response: `"Invalid Order ID format!"`

---

#### TC-ORDER-10: Get Order — ไม่เจอ

**Steps:**
1. ส่ง `GET /api/orders/507f1f77bcf86cd799439011`

**Expected Result:**
- Status: `404 Not Found`
- Response: `"Order not found!"`

---

#### TC-ORDER-11: Update Order — Pending → Paid

**Steps:**
1. Login user ที่มี order status "Pending"
2. ส่ง `PUT /api/orders/:orderId`
3. Body: `{ "status": "Paid" }`

**Expected Result:**
- Status: `200 OK`
- Stock ถูก `$inc` (ลด quantity ของแต่ละ product)
- Response: `"Order updated successfully in accordance with sprint stock rules."`

---

#### TC-ORDER-12: Update Order — Stock ไม่พอตอน Paid

**Steps:**
1. Order Pending มี item quantity > stock ที่เหลือจริง
2. ส่ง `PUT /api/orders/:orderId`
3. Body: `{ "status": "Paid" }`

**Expected Result:**
- Status: `400 Bad Request`
- Response: `"Inventory deduction failed! Not enough stock left for product: '${item.productname}'."`
- Transaction ถูก rollback

---

#### TC-ORDER-13: Update Order — Paid → Canceled

**Steps:**
1. ส่ง `PUT /api/orders/:orderId` (order ที่ status = "Paid")
2. Body: `{ "status": "Canceled" }`

**Expected Result:**
- Status: `200 OK`
- Stock ถูก `$inc` (คืน quantity)
- Status เปลี่ยนเป็น "Canceled"

---

#### TC-ORDER-14: Update Order — Pending → Canceled

**Steps:**
1. ส่ง `PUT /api/orders/:orderId` (order ที่ status = "Pending")
2. Body: `{ "status": "Canceled" }`

**Expected Result:**
- Status: `200 OK`
- ไม่มีการปรับ stock (แค่เปลี่ยน status)
- Status เปลี่ยนเป็น "Canceled"

---

#### TC-ORDER-15: Update Order — Revert (Paid/Canceled → Pending) FORBIDDEN

**Steps:**
1. ส่ง `PUT /api/orders/:orderId` (order ที่ status = "Paid" หรือ "Canceled")
2. Body: `{ "status": "Pending" }`

**Expected Result:**
- Status: `400 Bad Request`
- Response: `"Illegal state transition! Cannot revert an order back to Pending from '${previousStatus}'."`

---

### 6. Admin

---

#### TC-ADMIN-01: Get Dashboard Stats

**Steps:**
1. Login admin
2. ส่ง `GET /api/admin/stats`

**Expected Result:**
- Status: `200 OK`
- Response:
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
- `totalProducts` = `Product.countDocuments({ isActive: true })`
- `totalCustomers` = `User.countDocuments({ role: "user" })`
- `totalOrders` = `Order.countDocuments()`
- `totalRevenue` = `Order.aggregate` (เฉพาะ `status: "Paid"`)

---

#### TC-ADMIN-02: Get All Orders (Admin)

**Steps:**
1. Login admin
2. ส่ง `GET /api/admin/orders`

**Expected Result:**
- Status: `200 OK`
- Response: orders ทั้งหมด (populated with userId: username, email, tel)

---

#### TC-ADMIN-03: Get All Products (Admin — รวม Inactive)

**Steps:**
1. Login admin
2. ส่ง `GET /api/admin/products`

**Expected Result:**
- Status: `200 OK`
- Response: `{ "success": true, "count": n, "data": [...] }`
- รวม products ที่ `isActive: false`

---

#### TC-ADMIN-04: Admin Middleware — 403 (ไม่ใช่ admin)

**Steps:**
1. Login user (role = "user")
2. ส่ง `GET /api/admin/stats`

**Expected Result:**
- Status: `403 Forbidden`
- Response: `"Admin access required!"`

---

#### TC-ADMIN-05: Admin Middleware — 401 (ไม่มี token)

**Steps:**
1. ไม่ login
2. ส่ง `GET /api/admin/stats`

**Expected Result:**
- Status: `401 Unauthorized`
- Response: `"No token found, access denied!"`

---

## Cookie Settings

```js
// Login (user.controller.js)
res.cookie("accessToken", token, {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  path: "/",
  maxAge: 60 * 60 * 1000,  // 1 hour
});

// Logout
res.clearCookie("accessToken", {
  httpOnly: true,
  secure: true,            // hardcoded true (not using isProd)
  sameSite: "none",
  path: "/",
});
```

---

## Rate Limit

| Setting | Value |
|---|---|
| **windowMs** | `15 * 60 * 1000` = 900,000 ms (15 นาที) |
| **max** | 500 requests/IP/window |
| **standardHeaders** | `true` |
| **legacyHeaders** | `false` |

---

## Seed Data

| Role | Email | Password |
|---|---|---|
| Admin | `admin@admin.com` | `admin12345` |
| User | `john@example.com` | `password123` |
| User | `jane@example.com` | `password123` |

**Seed command:** `node seed-users-mockdata.js`

---

## CORS

**Allowed Origins** (`src/config/cors.config.js`):
```
http://localhost:5173
http://localhost:5174
http://localhost:5175
https://group5-ecommerce-frontend-sprint2.vercel.app
https://group5-ecommerce-sprint2.vercel.app
```

Credentials: `true`

---

## Environment

| Environment | Base URL |
|---|---|
| **Local** | `http://localhost:3000` |
| **Production** | `https://group5-ecommerce-backend-sprint3.onrender.com` |

---

## Known Bugs / Notes

1. **Categories ไม่มี auth** — `POST/PUT/DELETE /api/categories` ไม่มี `authUser` + `adminOnly` ทุกคนเข้าถึงได้
2. **updateOrder ไม่มี adminOnly** — user ทั่วไปเปลี่ยน status order ได้ (แค่ต้องมี authToken)
3. **getOrder ไม่มี ownership check** — user ไหนก็ดู order ของคนอื่นได้ (แค่รู้ orderId)
4. **Admin endpoints ซ้ำซ้อน** — `/api/admin/orders` และ `/api/orders/all` ทำสิ่งเดียวกัน
5. **Logout clearCookie ใช้ `secure: true` เสมอ** — ไม่ check `isProd` ถ้าทดสอบ local ผ่าน HTTP อาจมีปัญหา
6. **Category เป็น hard delete** — ถ้าลบ category แล้ว product ที่ reference categoryId จะ broken
7. **checkout addressId null → 500** — ถ้าส่ง addressId ที่ไม่มีอยู่ จะเกิด `"Cannot read properties of null (reading 'label')"`
8. **Rate limit comment ผิด** — comment ใน code บอก 100 แต่ค่าจริงใน code คือ 500
9. **getUsers ไม่ exclude password** — `User.find()` ไม่มี `.select('-password')` แต่ schema มี `select: false` ทำให้ปกติดี
