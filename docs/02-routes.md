# คู่มือ Backend Group 5 — ไฟล์ 2: Routes ทั้งหมด

> อธิบายทุกบรรทัด + เหตุผลที่เขียนแบบนั้น

---

## ทำความเข้าใจ Routes ก่อน

Route คือการบอกว่า "ถ้ามี request มาที่ URL นี้ + method นี้ → ให้เรียกฟังก์ชันนี้"

```
router.METHOD("/path", middleware1, middleware2, controllerFunction)
         ↑        ↑          ↑           ↑              ↑
      GET/POST  URL path   ตรวจ auth  ตรวจ admin    ทำงานจริง
```

---

### 📊 ตารางรวมทุก API Endpoint (Quick Reference)

| Method | URL | Auth | คำอธิบาย |
|--------|-----|------|----------|
| POST | `/api/users/login` | ❌ | ล็อกอิน |
| POST | `/api/users/logout` | ❌ | ออกจากระบบ |
| POST | `/api/users` | ❌ | สมัครสมาชิก |
| GET | `/api/users/profile` | ✅ user | ดูข้อมูลตัวเอง |
| PUT | `/api/users/me` | ✅ user | แก้ไขชื่อ/เบอร์ตัวเอง |
| PUT | `/api/users/me/password` | ✅ user | เปลี่ยนรหัสผ่าน |
| GET | `/api/users/me/addresses` | ✅ user | ดูที่อยู่ทั้งหมด |
| POST | `/api/users/me/addresses` | ✅ user | เพิ่มที่อยู่ |
| PUT | `/api/users/me/addresses/:addressId` | ✅ user | แก้ที่อยู่ |
| DELETE | `/api/users/me/addresses/:addressId` | ✅ user | ลบที่อยู่ |
| GET | `/api/users` | 🛡️ admin | ดู user ทั้งหมด |
| GET | `/api/users/:id` | 🛡️ admin | ดู user คนเดียว |
| PUT | `/api/users/:id` | 🛡️ admin | แก้ user |
| DELETE | `/api/users/:id` | 🛡️ admin | ลบ user |
| GET | `/api/products` | ❌ | ดูสินค้าทั้งหมด |
| GET | `/api/products/:id` | ❌ | ดูสินค้าชิ้นเดียว |
| POST | `/api/products` | 🛡️ admin | สร้างสินค้า |
| PUT | `/api/products/:id` | 🛡️ admin | แก้สินค้า |
| DELETE | `/api/products/:id` | 🛡️ admin | soft delete สินค้า |
| GET | `/api/categories` | ❌ | ดูหมวดหมู่ทั้งหมด |
| GET | `/api/categories/:id` | ❌ | ดูหมวดหมู่เดียว |
| POST | `/api/categories` | ⚠️ ไม่มี auth | สร้างหมวดหมู่ |
| PUT | `/api/categories/:id` | ⚠️ ไม่มี auth | แก้หมวดหมู่ |
| DELETE | `/api/categories/:id` | ⚠️ ไม่มี auth | ลบหมวดหมู่ |
| GET | `/api/carts` | ✅ user | ดูตะกร้า |
| POST | `/api/carts` | ✅ user | เพิ่มสินค้าในตะกร้า |
| PATCH | `/api/carts/quantity/:productId` | ✅ user | เพิ่ม/ลดจำนวน (delta) |
| PUT | `/api/carts` | ✅ user | ตั้งจำนวนตรงๆ |
| POST | `/api/carts/edit` | ✅ user | ตั้งจำนวนตรงๆ |
| POST | `/api/carts/remove` | ✅ user | ลบสินค้าออกจากตะกร้า |
| DELETE | `/api/carts` | ✅ user | ล้างตะกร้า |
| POST | `/api/carts/clear` | ✅ user | ล้างตะกร้า |
| POST | `/api/orders/checkout` | ✅ user | สร้างออเดอร์ |
| GET | `/api/orders` | ✅ user | ดูออเดอร์ของตัวเอง |
| GET | `/api/orders/all` | 🛡️ admin | ดูออเดอร์ทั้งหมด |
| GET | `/api/orders/:orderId` | ✅ user | ดูออเดอร์ทีละอัน |
| PUT | `/api/orders/:orderId` | ✅ user | เปลี่ยนสถานะออเดอร์ |
| GET | `/api/admin/stats` | 🛡️ admin | dashboard stats |
| GET | `/api/admin/orders` | 🛡️ admin | ดูออเดอร์ทั้งหมด |
| GET | `/api/admin/products` | 🛡️ admin | ดูสินค้าทั้งหมด (รวม inactive) |

> ✅ = ต้องล็อกอิน, 🛡️ = ต้องเป็น admin, ❌ = ไม่ต้องล็อกอิน, ⚠️ = มีปัญหา (ควรแก้)

---

## `src/routes/index.js` — ประตูหลัก

```js
import { Router } from "express";
```
- `Router` คือ mini-app ของ express สำหรับจัดกลุ่ม routes
- แทนที่จะเขียน routes ทุกอันใน `server.js` → แยกออกเป็นหลายไฟล์ แล้วมา import รวมที่นี่

```js
import { router as productsRouter } from "./products.routes.js";
import { router as categoriesRouter } from "./categories.routes.js";
import { router as userRouter } from "./user.routes.js";
import { router as cartsRouter } from "./cart.routes.js";
import { router as orderRouter } from "./order.routes.js";
import { router as adminRouter } from "./admin.routes.js";
```
- import router ของแต่ละโมดูล
- ทุกไฟล์ export ชื่อว่า `router` เหมือนกัน → ใช้ `as` เปลี่ยนชื่อเพื่อกันสับสน
- เช่น `router as productsRouter` = เปลี่ยนชื่อเป็น `productsRouter` ในไฟล์นี้

```js
export const router = Router();
```
- สร้าง router ตัวใหม่ของไฟล์นี้ และ export ออกไปให้ `server.js` ใช้

```js
router.use("/products", productsRouter);
router.use("/categories", categoriesRouter);
router.use("/users", userRouter);
router.use("/carts", cartsRouter);
router.use("/orders", orderRouter);
router.use("/admin", adminRouter);
```
- `router.use("/products", productsRouter)` = URL ที่ขึ้นต้นด้วย `/products` → ไปจัดการที่ `productsRouter`
- เพราะใน `server.js` mount ไว้ที่ `/api` → URL จริงจะเป็น `/api/products`, `/api/users` ฯลฯ
- แยกแบบนี้ทำให้แต่ละโมดูลเป็นอิสระ — แก้ products ไม่กระทบ orders

---

## `src/routes/user.routes.js`

```js
import { Router } from "express";
import { authUser, adminOnly } from "../middleware/authUser.js";
```
- import middleware สำหรับตรวจสอบสิทธิ์

```js
export const router = Router();
```
- สร้าง router ของ users

```js
import {
  createUser, getUsers, getUser, updateUser, deleteUser,
  userLogin, authenUser, userLogout,
  getUserAddresses, addUserAddress, updateUserAddress, deleteUserAddress,
  updateMyProfile, changeMyPassword,
} from "../modules/user/user.controller.js";
```
- import ฟังก์ชันทั้งหมดจาก controller
- หมายเหตุ: ปกติ import ควรอยู่ข้างบนก่อน `export const router` แต่ใน JS module system ไม่ทำให้ error

```js
router.post("/login", userLogin);
```
- POST `/api/users/login` → เรียก `userLogin`
- ไม่มี `authUser` เพราะคนที่ยังไม่ล็อกอินต้องเรียกได้

```js
router.post("/logout", userLogout);
```
- POST `/api/users/logout` → ล้าง cookie
- ไม่มี auth เพราะถ้า token หมดอายุแล้ว ก็ควรจะ logout ได้อยู่ดี

```js
router.get("/profile", authUser, authenUser);
```
- GET `/api/users/profile` → ต้องล็อกอินก่อน (`authUser`) แล้วถึงเรียก `authenUser`
- ใช้ตรวจสอบว่า token ยังใช้ได้ไหม และดึงข้อมูล profile

```js
router.get("/me/addresses", authUser, getUserAddresses);
router.post("/me/addresses", authUser, addUserAddress);
router.put("/me/addresses/:addressId", authUser, updateUserAddress);
router.delete("/me/addresses/:addressId", authUser, deleteUserAddress);
```
- `/me/addresses` = ที่อยู่ของ user ที่ล็อกอินอยู่ (ไม่ใช่ user คนอื่น)
- `:addressId` = dynamic parameter — ค่าจะเปลี่ยนตาม address ที่จะแก้/ลบ เช่น `/me/addresses/64abc123`
- ต้องล็อกอินทุกอัน แต่ไม่ต้องเป็น admin

```js
router.post("/", createUser);
```
- POST `/api/users` → สมัครสมาชิก
- ไม่มี auth เพราะคนใหม่ยังไม่มี account

```js
router.put("/me", authUser, updateMyProfile);
router.put("/me/password", authUser, changeMyPassword);
```
- `/me` = แก้ข้อมูลตัวเอง (username, tel)
- `/me/password` = เปลี่ยนรหัสผ่านตัวเอง
- ทั้งคู่ต้องล็อกอินก่อน

```js
router.get("/", authUser, adminOnly, getUsers);
router.get("/:id", authUser, adminOnly, getUser);
router.put("/:id", authUser, adminOnly, updateUser);
router.delete("/:id", authUser, adminOnly, deleteUser);
```
- routes เหล่านี้เป็น admin-only
- middleware chain: `authUser` ทำก่อน → ถ้าผ่านแล้ว `adminOnly` ทำ → ถ้าผ่านแล้วถึงถึง controller
- `:id` = MongoDB ObjectId ของ user ที่ต้องการ

**⚠️ ข้อควรระวัง:** ลำดับ route สำคัญมาก!
- `router.get("/", ...)` ต้องมาก่อน `router.get("/:id", ...)`
- แต่ `/me` และ `/me/addresses` ต้องมาก่อน `/:id` เสมอ
- เพราะ Express จับ URL จากบนลงล่าง — ถ้า `/:id` มาก่อน จะจับ `/me` เป็น id แทน

---

## `src/routes/products.routes.js`

```js
import { Router } from "express";
import { authUser, adminOnly } from "../middleware/authUser.js";
import {
  getProducts, getProduct, createProduct, updateProduct, deleteProduct,
} from "../modules/products/product.controller.js";

export const router = Router();
```

```js
router.get("/", getProducts);
router.get("/:id", getProduct);
```
- ดูสินค้าไม่ต้องล็อกอิน — ใครก็ดูได้ (public)
- ใช้ตอน แสดงหน้าสินค้าบน frontend ที่ยังไม่ได้ล็อกอิน

```js
router.post("/", authUser, adminOnly, createProduct);
router.put("/:id", authUser, adminOnly, updateProduct);
router.delete("/:id", authUser, adminOnly, deleteProduct);
```
- สร้าง/แก้/ลบสินค้า → admin เท่านั้น
- ลบสินค้าใช้ DELETE method แต่จริง ๆ แค่ soft delete (ตั้ง `isActive: false`)

---

## `src/routes/categories.routes.js`

```js
import { Router } from "express";
export const router = Router();
import {
  getCategories, getCategory, createCategory, updateCategory, deleteCategory,
} from "../modules/categories/categories.controller.js";

router.get("/", getCategories);
router.get("/:id", getCategory);
router.post("/", createCategory);
router.put("/:id", updateCategory);
router.delete("/:id", deleteCategory);
```
- **⚠️ ไม่มี auth เลย** — ทุกคน create/update/delete category ได้
- นี่คือ bug/oversight ที่ควรแก้ — ควรใส่ `authUser, adminOnly` ในส่วน POST, PUT, DELETE

---

## `src/routes/cart.routes.js`

```js
import { Router } from "express";
import { authUser } from "../middleware/authUser.js";
import {
  addToCart, getCart, clearCart, editCartItem, updateCartQuantity, removeCartItem,
} from "../modules/carts/cart.controller.js";

export const router = Router();
```

```js
router.get("/", authUser, getCart);
```
- GET `/api/carts` → ดูตะกร้าของตัวเอง → ต้องล็อกอิน

```js
router.post("/", authUser, addToCart);
```
- POST `/api/carts` → เพิ่มสินค้าเข้าตะกร้า

```js
router.patch("/quantity/:productId", authUser, updateCartQuantity);
```
- PATCH = แก้ข้อมูลบางส่วน (ต่างจาก PUT ที่แทนทั้งหมด)
- `:productId` = สินค้าที่ต้องการเพิ่ม/ลดจำนวน
- Delta adjustment: ส่ง `+1` หรือ `-1` เพื่อเพิ่มหรือลด

```js
router.put("/", authUser, editCartItem);
router.post("/edit", authUser, editCartItem);
```
- ทั้งสอง route เรียกฟังก์ชันเดียวกัน (`editCartItem`)
- เหตุผล: มีทั้ง PUT และ POST `/edit` เพื่อรองรับ frontend ที่อาจเรียกได้หลาย pattern
- เป็น absolute override — ส่งจำนวนที่ต้องการโดยตรง เช่น ตั้งเป็น 5

```js
router.post("/remove", authUser, removeCartItem);
```
- POST แทน DELETE เพราะ frontend บางครั้งส่ง body ใน POST ได้ง่ายกว่า DELETE

```js
router.delete("/", authUser, clearCart);
router.post("/clear", authUser, clearCart);
```
- เช่นเดียวกัน — มี 2 route ทำงานเหมือนกัน เพื่อ flexibility

---

## `src/routes/order.routes.js`

```js
import { Router } from "express";
import {
  createOrder, getMyOrders, getAllOrders, getOrder, updateOrder,
} from "../modules/order/order.controller.js";
import { authUser, adminOnly } from "../middleware/authUser.js";

export const router = Router();
```

```js
router.post("/checkout", authUser, createOrder);
```
- POST `/api/orders/checkout` → สร้าง order จากตะกร้า

```js
router.get("/", authUser, getMyOrders);
```
- GET `/api/orders` → ดูออเดอร์ของตัวเอง

```js
router.get("/all", authUser, adminOnly, getAllOrders);
```
- GET `/api/orders/all` → admin ดูออเดอร์ทั้งหมดในระบบ
- `/all` ต้องมาก่อน `/:orderId` — เพราะ Express อ่านจากบนลงล่าง

```js
router.get("/:orderId", authUser, getOrder);
router.put("/:orderId", authUser, updateOrder);
```
- **⚠️ `updateOrder` ไม่มี `adminOnly`** — user ธรรมดาเรียกได้
- ควรใส่ `adminOnly` เพราะการเปลี่ยน status order ควรเป็นสิทธิ์ admin

---

## `src/routes/admin.routes.js`

```js
import { Router } from "express";
import { authUser, adminOnly } from "../middleware/authUser.js";
import { getAdminStats, getAdminOrders, getAdminProducts } from "../modules/admin/admin.controller.js";

export const router = Router();

router.get("/stats", authUser, adminOnly, getAdminStats);
router.get("/orders", authUser, adminOnly, getAdminOrders);
router.get("/products", authUser, adminOnly, getAdminProducts);
```
- ทุก route ใน admin ต้องมีทั้ง `authUser` และ `adminOnly`
- `/admin/stats` = ข้อมูล dashboard เช่น จำนวน product, order, revenue
- `/admin/orders` = orders ทั้งหมด (เหมือน `/orders/all` แต่ใช้ controller คนละตัว)
- `/admin/products` = สินค้าทั้งหมดรวมที่ `isActive: false` ด้วย (ต่างจาก public `/products`)

---

## 📋 คู่มือ API แบบครบทุก endpoint — สำหรับคนไม่เคยเขียน backend

> แต่ละ endpoint ประกอบด้วย:
> - **Method + URL** — วิธีเรียกและที่อยู่
> - **Auth** — ต้องล็อกอินไหม / ต้องเป็น admin ไหม
> - **Request body** — ต้องส่งอะไรไปบ้าง (JSON)
> - **Response** — จะได้อะไรกลับมา
> - **Error** — error ที่พบบ่อย

---

### 👤 User Endpoints

#### `POST /api/users` — สมัครสมาชิก
| หัวข้อ | รายละเอียด |
|-------|-----------|
| **Auth** | ❌ ไม่ต้องล็อกอิน |
| **Request** | `{ "username", "email", "password", "tel", "address": [{ "label", "recieveName", "recieveAddress", "recieveTel" }] }` |
| **Success** | `201` → `{ success: true, data: { _id, username, email, ... } }` |
| **Error** | `400` → email ซ้ำ / ลืมส่ง field ที่จำเป็น |

#### `POST /api/users/login` — ล็อกอิน
| หัวข้อ | รายละเอียด |
|-------|-----------|
| **Auth** | ❌ ไม่ต้องล็อกอิน |
| **Request** | `{ "email", "password" }` |
| **Success** | `200` → ได้ cookie `accessToken` + `{ success: true, data: { _id, username, email, tel, role } }` |
| **Error** | `401` → email ไม่พบ / password ผิด |

#### `POST /api/users/logout` — ออกจากระบบ
| หัวข้อ | รายละเอียด |
|-------|-----------|
| **Auth** | ❌ ไม่ต้องล็อกอิน (ถ้า token หมดอายุแล้วก็ logout ได้) |
| **Success** | `200` → ลบ cookie, `{ success: true, message: "Logged out successfully." }` |

#### `GET /api/users/profile` — ดูข้อมูลตัวเอง
| หัวข้อ | รายละเอียด |
|-------|-----------|
| **Auth** | ✅ ต้องล็อกอิน |
| **Success** | `200` → `{ success: true, data: { _id, username, email, tel, role } }` |
| **Error** | `401` → token ไม่มี / หมดอายุ |

#### `PUT /api/users/me` — แก้ไขข้อมูลตัวเอง
| หัวข้อ | รายละเอียด |
|-------|-----------|
| **Auth** | ✅ ต้องล็อกอิน |
| **Request** | `{ "username"?, "tel"? }` (ส่งแค่ field ที่จะแก้) |
| **Success** | `200` → `{ success: true, message: "Profile updated successfully!" }` |

#### `PUT /api/users/me/password` — เปลี่ยนรหัสผ่าน
| หัวข้อ | รายละเอียด |
|-------|-----------|
| **Auth** | ✅ ต้องล็อกอิน |
| **Request** | `{ "currentPassword", "newPassword" }` |
| **Success** | `200` → `{ success: true, message: "เปลี่ยนรหัสผ่านสำเร็จ" }` |
| **Error** | `400` → currentPassword ไม่ถูกต้อง |

#### `GET /api/users/me/addresses` — ดูที่อยู่ทั้งหมดของตัวเอง
| หัวข้อ | รายละเอียด |
|-------|-----------|
| **Auth** | ✅ ต้องล็อกอิน |
| **Success** | `200` → `{ success: true, count: 2, data: [{ label, recieveName, ... }] }` |

#### `POST /api/users/me/addresses` — เพิ่มที่อยู่
| หัวข้อ | รายละเอียด |
|-------|-----------|
| **Auth** | ✅ ต้องล็อกอิน |
| **Request** | `{ "label", "recieveName", "recieveAddress", "recieveTel", "isDefault"? }` |

#### `PUT /api/users/me/addresses/:addressId` — แก้ที่อยู่
| หัวข้อ | รายละเอียด |
|-------|-----------|
| **Auth** | ✅ ต้องล็อกอิน |
| **Request** | ส่ง field ที่จะแก้ (อย่างน้อย 1 field) |
| **Error** | `400` → ถ้า body ว่าง |

#### `DELETE /api/users/me/addresses/:addressId` — ลบที่อยู่
| หัวข้อ | รายละเอียด |
|-------|-----------|
| **Auth** | ✅ ต้องล็อกอิน |

#### `GET /api/users` — Admin ดู user ทั้งหมด
| หัวข้อ | รายละเอียด |
|-------|-----------|
| **Auth** | ✅ ต้องเป็น **admin** |

#### `GET /api/users/:id` — Admin ดู user คนเดียว
| Auth | ✅ ต้องเป็น **admin** |
| **Error** | `404` → ไม่พบ user id นี้ |

#### `PUT /api/users/:id` — Admin แก้ user
| Auth | ✅ ต้องเป็น **admin** |

#### `DELETE /api/users/:id` — Admin ลบ user
| Auth | ✅ ต้องเป็น **admin** |

---

### 📦 Product Endpoints

#### `GET /api/products` — ดูสินค้าทั้งหมด
| หัวข้อ | รายละเอียด |
|-------|-----------|
| **Auth** | ❌ ไม่ต้องล็อกอิน (public) |
| **Query params** | `?productname=ไก่` (ค้นหา), `?categoryId=...` (กรอง), `?sort=price_asc`/`price_dsc`, `?page=2&limit=8` |
| **Response** | `{ success: true, count, pagination: { totalProducts, totalPages, currentPage, limit }, data: [...] }` |

#### `GET /api/products/:id` — ดูสินค้าชิ้นเดียว
| Auth | ❌ ไม่ต้องล็อกอิน |
| **Error** | `404` → ไม่พบสินค้า |

#### `POST /api/products` — สร้างสินค้าใหม่
| Auth | ✅ ต้องเป็น **admin** |
| **Request** | `{ "productname", "price", "categoryId", "quantity"?, "imageUrl"? }` |

#### `PUT /api/products/:id` — แก้สินค้า
| Auth | ✅ ต้องเป็น **admin** |

#### `DELETE /api/products/:id` — ลบสินค้า (soft delete)
| Auth | ✅ ต้องเป็น **admin** |
| **หมายเหตุ** | ไม่ได้ลบจริง — แค่ set `isActive: false` เพื่อให้ order เก่ายังอ่านข้อมูลได้ |

---

### 🏷️ Category Endpoints

#### `GET /api/categories` — ดูหมวดหมู่ทั้งหมด
| Auth | ❌ ไม่ต้องล็อกอิน |

#### `GET /api/categories/:id` — ดูหมวดหมู่เดียว
| Auth | ❌ ไม่ต้องล็อกอิน |

#### `POST /api/categories` — สร้างหมวดหมู่
| Auth | ⚠️ **ปัจจุบันไม่มี auth — ใครก็สร้างได้** (ควรแก้โดยเพิ่ม adminOnly) |

#### `PUT /api/categories/:id` — แก้หมวดหมู่
| Auth | ⚠️ **ปัจจุบันไม่มี auth** |

#### `DELETE /api/categories/:id` — ลบหมวดหมู่ (ลบจริง!)
| Auth | ⚠️ **ปัจจุบันไม่มี auth** |
| ⚠️ | **ลบจริง** ไม่ใช่ soft delete — ถ้าหมวดนี้มีสินค้าอยู่ จะทำให้สินค้าเหล่านั้นชี้ไปที่หมวดที่ไม่มีอยู่จริง |

---

### 🛒 Cart Endpoints

#### `GET /api/carts` — ดูตะกร้าของตัวเอง
| Auth | ✅ ต้องล็อกอิน |
| **Response** | `{ success: true, data: { userId, items: [{ productId, quantity, price, name }] } }` |

#### `POST /api/carts` — เพิ่มสินค้าเข้าตะกร้า
| Auth | ✅ ต้องล็อกอิน |
| **Request** | `{ "productId", "quantity"? (default: 1) }` |
| **Error** | `400` → stock ไม่พอ / quantity ไม่ถูกต้อง |

#### `PATCH /api/carts/quantity/:productId` — เพิ่ม/ลดจำนวน (delta)
| Auth | ✅ ต้องล็อกอิน |
| **Request** | `{ "quantity": +1 }` (ส่ง +1 = เพิ่ม, -2 = ลด) |
| **Error** | `400` → quantity ทำให้ติดลบ / stock ไม่พอตอนเพิ่ม |

#### `PUT /api/carts` หรือ `POST /api/carts/edit` — ตั้งจำนวนตรงๆ
| Auth | ✅ ต้องล็อกอิน |
| **Request** | `{ "productId", "quantity": 5 }` (ตั้งเป็น 5 เลย) |

#### `DELETE /api/carts` หรือ `POST /api/carts/clear` — ล้างตะกร้า
| Auth | ✅ ต้องล็อกอิน |

#### `POST /api/carts/remove` — ลบสินค้า 1 ชิ้นออกจากตะกร้า
| Auth | ✅ ต้องล็อกอิน |
| **Request** | `{ "productId" }` |

---

### 📄 Order Endpoints

#### `POST /api/orders/checkout` — สร้างออเดอร์ (checkout)
| หัวข้อ | รายละเอียด |
|-------|-----------|
| **Auth** | ✅ ต้องล็อกอิน |
| **Request** | `{ "addressId"?, "paymentMethod": "Cash on Delivery" | "Bank transfer" }` |
| **หมายเหตุ** | ถ้าไม่ส่ง addressId → ใช้ที่อยู่ default หรืออันแรก |
| **Error** | `400` → ตะกร้าว่าง / ไม่มีที่อยู่ / สินค้าหมด / stock ไม่พอ |

#### `GET /api/orders` — ดูออเดอร์ของตัวเอง
| Auth | ✅ ต้องล็อกอิน |
| **Response** | เรียงจากใหม่สุด → เก่าสุด |

#### `GET /api/orders/all` — Admin ดูออเดอร์ทั้งหมด
| Auth | ✅ ต้องเป็น **admin** |

#### `GET /api/orders/:orderId` — ดูออเดอร์ทีละอัน
| Auth | ✅ ต้องล็อกอิน |
| ⚠️ | ปัจจุบัน **ไม่ได้ตรวจ** ว่า user นี้เป็นเจ้าของออเดอร์ — user ใดก็ดูได้ถ้ารู้ orderId |

#### `PUT /api/orders/:orderId` — เปลี่ยนสถานะออเดอร์
| Auth | ✅ ต้องล็อกอิน |
| **Request** | `{ "status": "Paid" | "Canceled" }` |
| ⚠️ | ปัจจุบัน **ไม่มี adminOnly** — user ธรรมดาเปลี่ยนสถานะได้ (ควรรีบแก้) |
| **State Machine** | `Pending → Paid → Canceled` ✅ ไปข้างหน้าได้เท่านั้น ❌ ห้ามย้อนกลับ |

---

### 🔧 Admin Endpoints

#### `GET /api/admin/stats` —  dashboard stats
| Auth | ✅ ต้องเป็น **admin** |
| **Response** | `{ totalProducts, totalCustomers, totalOrders, totalRevenue }` |

#### `GET /api/admin/orders` — ดูออเดอร์ทั้งหมด (admin version)
| Auth | ✅ ต้องเป็น **admin** |

#### `GET /api/admin/products` — ดูสินค้าทั้งหมด (รวมที่ inactive)
| Auth | ✅ ต้องเป็น **admin** |
| **ต่างจาก public** | public `/api/products` แสดงเฉพาะ `isActive: true` — อันนี้เห็นหมด |

---

### 🔥 Error Response Format (ทุก endpoint เหมือนกัน)

```json
{
  "success": false,
  "error": {
    "status": 400,
    "message": "คำอธิบาย error",
    "path": "/api/users/login",
    "method": "POST",
    "timestamp": "2025-01-01T00:00:00.000Z"
  }
}
```

### 🧪 ตัวอย่างการทดสอบครบทุก flow ด้วย curl

```bash
# ===== 1. ดูสินค้าทั้งหมด =====
curl http://localhost:3000/api/products

# ===== 2. สมัครสมาชิก =====
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"username":"test","email":"test@test.com","password":"pass1234","tel":"0800000000","address":[{"label":"home","recieveName":"test","recieveAddress":"123 Bangkok","recieveTel":"0800000000","isDefault":true}]}'

# ===== 3. ล็อกอิน =====
curl -X POST http://localhost:3000/api/users/login \
  -H "Content-Type: application/json" \
  -c cookies.txt \
  -d '{"email":"test@test.com","password":"pass1234"}'

# ===== 4. ดู profile =====
curl http://localhost:3000/api/users/profile -b cookies.txt

# ===== 5. เพิ่มสินค้าในตะกร้า =====
curl -X POST http://localhost:3000/api/carts \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{"productId":"ใส่IDสินค้าจริง","quantity":2}'

# ===== 6. ดูตะกร้า =====
curl http://localhost:3000/api/carts -b cookies.txt

# ===== 7. checkout =====
curl -X POST http://localhost:3000/api/orders/checkout \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{"paymentMethod":"Cash on Delivery"}'
```
