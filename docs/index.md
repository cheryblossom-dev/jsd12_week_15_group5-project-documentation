# 🛒 Group 5 E-Commerce Backend

> คู่มือนี้เขียนขึ้นสำหรับ **คนที่ไม่เคยเขียน backend มาก่อน** — อธิบายตั้งแต่พื้นฐาน
> ใช้ภาษาง่ายๆ มีรูปภาพ (ASCII) และตัวอย่างให้เห็นของจริง

---

## สารบัญสำหรับมือใหม่

| ถ้าอยากรู้เรื่อง... | เปิดไฟล์นี้ |
|-------------------|-----------|
| backend คืออะไร, tech stack, วิธีรันโปรเจกต์ | ไฟล์นี้ (index.md) |
| server, middleware, config ทำงานยังไง | `01-server-config-middleware.md` |
| API endpoint แต่ละอันคืออะไร เรียกยังไง | `02-routes.md` |
| ระบบสมัครสมาชิก, ล็อกอิน, ที่อยู่ | `03-user-module.md` |
| สินค้าและหมวดหมู่ | `04-product-category-module.md` |
| ตะกร้าสินค้า + ระบบเช็ค stock | `05-cart-stock-module.md` |
| การสั่งซื้อ (checkout), สถานะออเดอร์ | `06-order-module.md` |
| หน้า admin + workflow รวมทั้งระบบ | `07-admin-stock-workflow.md` |

---

## 📖 แผนการอ่าน — เริ่มต้นยังไง

คู่มือนี้มี 10 ไฟล์ แต่ **ไม่ต้องอ่านทุกอย่าง** ให้เลือกตามความต้องการ:

### 🟢 สำหรับมือใหม่มาก (ไม่เคยเขียน backend)

| ลำดับ | ไฟล์ | ใช้อ่าน |
|-------|------|---------|
| 1️⃣ | **index.md** | ทำความรู้จัก backend, tech stack, วิธีรันโปรเจกต์ |
| 2️⃣ | **01-server-config-middleware** | เข้าใจว่า server ทำงานยังไง |
| 3️⃣ | **02-routes** (ส่วนแรก) | ดู API endpoint ที่มีทั้งหมด |
| 4️⃣ | **03-user-module** (ส่วนอธิบายโค้ด) | ดูตัวอย่างโค้ดจริง เริ่มจากสมัครสมาชิก + ล็อกอิน |
| 5️⃣ | **09-glossary** | อ่านศัพท์ที่ไม่เข้าใจ |

> ✅ แค่นี้ก็พอเข้าใจภาพรวมแล้ว — ที่เหลือค่อยกลับมาอ่านทีหลัง

### 🟡 สำหรับคนที่เริ่มคล่องแล้ว

| ไฟล์ | อ่านตรงไหน |
|------|-----------|
| **03 → 06** | ส่วน "API Reference" — request/response examples |
| **08-faq-troubleshooting** | ปัญหาที่เจอบ่อย + วิธี debug |
| **10-deployment-guide** | วิธี deploy ขึ้น Render + Vercel |

### 🔴 สำหรับคนที่ต้องการเข้าใจลึก

| ไฟล์ | อ่านตรงไหน |
|------|-----------|
| **03 → 06** | ส่วน "Code Deep Dive" — I/O walkthrough ทุกฟังก์ชัน |
| **03 → 06** | ส่วน "Function Flow Charts" — workflow + decision tree |
| **09-glossary** | ส่วน "Deep Dive Concepts" — async/await, destructuring, etc. |

### ⚡ Quick Start (อยากเห็นของเลย)

```
1. npm install
2. สร้างไฟล์ .env (MONGODB_URI, JWT_SECRET)
3. npm run dev          ← รัน server
4. curl http://localhost:3000/api/products   ← ทดสอบ
5. npm run userseed     ← สร้าง user ทดสอบ
```

---

## 🤔 "Backend" คืออะไร? อธิบายแบบโลกจริง

สมมติคุณเปิดร้านขายของออนไลน์:

| ของจริง | ใน code |
|---------|---------|
| หน้าร้าน (เว็บไซต์ที่ลูกค้าเห็น) | **Frontend** (React/Vue) |
| **โกดังเก็บสินค้า** + **พนักงานจัดการออเดอร์** ที่ลูกค้าไม่เห็น | **Backend** (โปรเจกต์นี้) |
| สมุดจดรายการสินค้าทั้งหมด | **Database** (MongoDB) |
| พนักงานตรวจบัตร ปชช. ก่อนเข้าซื้อ | **JWT Auth** |
| กฎ "ซื้อของต้องมีตังค์" | **Validation** |
| ใบเสร็จที่เก็บไว้ดูทีหลัง | **Order History** |

Backend ตัวนี้คือ **ระบบหลังบ้าน** ที่คอย:
- รับคำขอจากหน้าเว็บ (frontend)
- ตรวจสอบว่า "ขอดูของ / จะซื้อ / แก้ของ" → มีสิทธิ์ไหม
- คุยกับฐานข้อมูล MongoDB
- ส่งข้อมูลกลับไปให้หน้าเว็บแสดงผล

---

## 🧱 Tech Stack — เครื่องมือที่ใช้

| ชื่อ | เอาไว้ทำอะไร | อธิบายง่ายๆ |
|-----|-------------|------------|
| **Node.js** | ตัวรัน JavaScript ฝั่ง server | ทำให้ JavaScript ทำงานนอก browser ได้ |
| **Express** | Framework สร้าง API | ชุดคำสั่งสำเร็จรูปที่ทำให้เขียน server ง่ายขึ้น |
| **MongoDB** | ฐานข้อมูล (NoSQL) | เหมือน Google Sheets ที่เก็บข้อมูลเป็น documents |
| **Mongoose** | ตัวกลางคุยกับ MongoDB | ทำให้เขียนคำสั่งคุยกับ DB เป็นภาษา JS แทน SQL |
| **JWT** | ระบบยืนยันตัวตน | เหมือนบัตรผ่าน — พก token ไว้ใน cookie เพื่อบอกว่า "ฉันคือใคร" |
| **bcrypt** | เข้ารหัสรหัสผ่าน | เปลี่ยน password เป็นรหัสลับที่อ่านกลับไม่ได้ |
| **dotenv** | จัดการความลับ (.env) | เก็บ secret key, URL ฐานข้อมูล แยกจากโค้ด |

---

## 🗺️ ความสัมพันธ์ของฐานข้อมูล (ER Diagram)

```
┌─────────────────────┐
│        User         │
│─────────────────────│
│ _id (PK)            │
│ username, email     │
│ password (hashed)   │
│ tel, role           │
│ address[] ────────┐ │  ← ที่อยู่ฝังใน User (embedded)
└─────────────────────┘ │
                        │
┌──────────────────┐    │
│     Product      │    │
│──────────────────│    │
│ _id (PK)         │    │
│ productname      │    │
│ price, quantity  │    │
│ categoryId (FK)──┼──┐ │
│ isActive         │  │ │
└──────────────────┘  │ │
                      │ │
┌──────────────────┐  │ │
│    Category      │  │ │
│──────────────────│  │ │
│ _id (PK)         │◄─┘ │
│ categoryname     │    │
└──────────────────┘    │
                        │
┌──────────────────┐    │
│      Cart        │    │
│──────────────────│    │
│ _id (PK)         │    │
│ userId (FK) ─────┼────┘
│ items[] ─────────┼──┐
│   productId (FK) │  │  ← ลิงก์ไป Product
│   quantity       │  │
│   price (snap)   │  │
│ updatedAt (TTL)  │  │
└──────────────────┘  │
                      │
┌──────────────────┐  │
│      Order       │  │
│──────────────────│  │
│ _id (PK)         │  │
│ userId (FK) ─────┼──┘
│ items[] ─────────┼──┘
│   productId (FK) │    ← ลิงก์ไป Product
│   productname    │    ← snapshot (ไม่เปลี่ยนตาม)
│   price          │    ← snapshot
│ deliveryAddress  │    ← copy จาก User (snapshot)
│ subtotal, total  │
│ status           │    ← Pending → Paid / Canceled
│ timestamps       │
└──────────────────┘
```

### คำอธิบายความสัมพันธ์

| ความสัมพันธ์ | แบบ | อธิบาย |
|-------------|------|--------|
| User → Cart | 1:1 | 1 user มี 1 cart เท่านั้น |
| Cart → Product | N:N | cart 1 ใบมีหลายสินค้า, สินค้า 1 ตัวอยู่ในหลาย cart ได้ |
| User → Order | 1:N | 1 user มีหลาย order ได้ |
| Order → Product | N:N | order 1 ใบมีหลายสินค้า |
| Category → Product | 1:N | 1 category มีหลายสินค้า |
| User → Address | 1:N | 1 user มีหลายที่อยู่ (embedded) |

---

## 🚀 วิธีรันโปรเจกต์นี้ (Setup Guide)

### ก่อนเริ่ม: สิ่งที่ต้องมี

1. **Node.js** — [โหลดที่นี่](https://nodejs.org/) (ใช้ version 18+)
2. **MongoDB** — ใช้ [MongoDB Atlas](https://www.mongodb.com/atlas) (ฟรี) หรือติดตั้ง本地
3. **โค้ด editor** — แนะนำ [VS Code](https://code.visualstudio.com/)

### ขั้นตอน

#### 1. ติดตั้ง dependencies

```bash
# อยู่ที่ root โปรเจกต์ (มีไฟล์ package.json)
npm install
```

#### 2. สร้างไฟล์ `.env`

สร้างไฟล์ชื่อ `.env` ใน root โปรเจกต์ (ข้างๆ package.json):

```env
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/
JWT_SECRET=ใส่ข้อความอะไรก็ได้ยาวๆ เช่น GROUP5_SECRET_KEY_2025
PORT=3000
NODE_ENV=development
```

| ตัวแปร | จำเป็น? | เอาไว้ทำอะไร |
|--------|---------|-------------|
| `MONGODB_URI` | ✅ | URL สำหรับเชื่อมต่อ MongoDB — ได้จาก Atlas |
| `JWT_SECRET` | ✅ | ข้อความลับสำหรับเซ็น JWT token (ตั้งอะไรก็ได้ ยิ่งยาวยิ่งดี) |
| `PORT` | ❌ | Port ที่ server จะรัน (default: 3000) |
| `NODE_ENV` | ❌ | `development` หรือ `production` — มีผลกับ cookie setting |

#### 3. รัน server

```bash
# โหมดพัฒนา (auto-restart เมื่อแก้โค้ด)
npm run dev

# ถ้ายังไม่มี script dev ให้ใช้
node src/server.js
```

ถ้าเห็นข้อความ:
```
MongoDB Connected 🟢
Server is running on port 3000 🌏
```

แสดงว่า server พร้อมทำงานแล้ว! 🎉

#### 4. ทดสอบว่า server ทำงาน

เปิด terminal ใหม่ หรือใช้ browser ไปที่:
```
http://localhost:3000/
```

ควรเห็น HTML หน้า welcome หรือข้อความ health check

---

#### 5. สร้าง User ทดสอบ (Seed Data)

โปรเจกต์นี้มี **seed script** สำหรับสร้าง user ทดสอบ 10 คน (รวม admin 1 คน) เพื่อให้ทดสอบระบบได้ทันที:

```bash
# รัน seed script
npm run userseed
```

**รหัสผ่านของ user ทุกคนคือ: `password123`**

| ชื่อ | Email | Role | เอาไว้ทดสอบอะไร |
|------|-------|------|----------------|
| john_doe | john@example.com | user | ล็อกอินทั่วไป, สั่งซื้อ |
| jane_smith | jane@example.com | user | ล็อกอินทั่วไป |
| bob_marley | bob@example.com | user | ล็อกอินทั่วไป |
| alice_wonder | alice@example.com | user | ล็อกอินทั่วไป |
| tom_riddle | tom@example.com | user | ล็อกอินทั่วไป |
| jerry_mouse | jerry@example.com | user | ล็อกอินทั่วไป |
| harry_potter | harry@example.com | user | ล็อกอินทั่วไป |
| hermione_granger | hermione@example.com | user | ล็อกอินทั่วไป |
| ron_weasley | ron@example.com | user | ล็อกอินทั่วไป |
| **admin** | **admin@admin.com** | **admin** 🛡️ | **ดู stats, จัดการสินค้า, ดูออเดอร์ทั้งหมด** |

> **Admin login:** `admin@admin.com` / `admin12345`
> **User login:** `john@example.com` / `password123` (user คนอื่นก็ใช้ password `password123` เหมือนกัน)

**หมายเหตุ:** seed script จะตรวจก่อนว่ามี email นี้ใน DB หรือยัง — ถ้ามีแล้วจะข้าม ไม่สร้างซ้ำ รันกี่ครั้งก็ได้ ไม่พัง

---

## 📡 API คืออะไร? เรียกยังไง?

### HTTP Methods — "กริยาที่บอกว่าอยากทำอะไร"

| Method | เหมือน... | ใช้ตอน |
|--------|----------|--------|
| **GET** | "ขอดูหน่อย" | ดูข้อมูล (สินค้า, ออเดอร์) |
| **POST** | "ขอเพิ่มเลย" | สร้างข้อมูลใหม่ (สมัคร, ล็อกอิน, เพิ่มสินค้า) |
| **PUT** | "ขอเปลี่ยนนะ" | แก้ไขข้อมูลทั้งหมด |
| **PATCH** | "ขอปรับหน่อย" | แก้ไขข้อมูลบางส่วน |
| **DELETE** | "ขอลบที" | ลบข้อมูล |

### URL Structure — "ที่อยู่ของแต่ละคำขอ"

```
POST  http://localhost:3000/api/users/login
↑            ↑              ↑        ↑
method    ที่อยู่ server    prefix   path
```

- `http://localhost:3000` = ตอนรันในเครื่องตัวเอง (production จะเป็น URL จริง)
- `/api` = บอกว่าเป็น API endpoint (กันสับสนกับหน้าเว็บ)
- `/users/login` = เส้นทางเฉพาะของฟังก์ชัน "ล็อกอิน"

### Status Code — "รหัสบอกผลลัพธ์"

| รหัส | ความหมาย | เกิดเมื่อ |
|------|----------|---------|
| **200** | ✅ OK | สำเร็จ |
| **201** | ✅ Created | สร้างข้อมูลสำเร็จ |
| **400** | ❌ Bad Request | ส่งข้อมูลผิด เช่น ลืมส่ง email |
| **401** | ❌ Unauthorized | ไม่ได้ล็อกอิน หรือ token หมดอายุ |
| **403** | ❌ Forbidden | ล็อกอินแล้ว แต่ไม่ใช่ admin |
| **404** | ❌ Not Found | หาข้อมูลไม่เจอ |
| **429** | ❌ Too Many Requests | ส่ง request ถี่เกินไป (rate limit) |
| **500** | ❌ Internal Server Error | error ที่ server ไม่ได้คาดไว้ |

---

## 🧪 ทดสอบ API ด้วย curl

> curl = คำสั่งใน terminal ที่ใช้ส่ง HTTP request เหมือน browser แต่ไม่ต้องเปิด browser

### ตัวอย่าง: ดูสินค้าทั้งหมด

```bash
curl http://localhost:3000/api/products
```

### ตัวอย่าง: สมัครสมาชิก

```bash
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{
    "username": "somchai",
    "email": "somchai@example.com",
    "password": "mypassword123",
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
  }'
```

### ตัวอย่าง: ล็อกอิน

```bash
curl -X POST http://localhost:3000/api/users/login \
  -H "Content-Type: application/json" \
  -c cookies.txt \
  -d '{"email": "somchai@example.com", "password": "mypassword123"}'
```

> `-c cookies.txt` = บันทึก cookie ที่ได้ (JWT token) ไว้ในไฟล์ เพื่อใช้ request ครั้งถัดไป

### ตัวอย่าง: เรียก API ที่ต้องล็อกอิน (ใช้ cookie ที่บันทึกไว้)

```bash
curl http://localhost:3000/api/users/profile -b cookies.txt
```

> `-b cookies.txt` = ส่ง cookie ที่บันทึกไว้ไปด้วย

---

## 🎯 สรุป — flow การทำงานพื้นฐาน

```
           ┌─────────────────────────────────────────────────────────┐
           │                   Frontend (React/Vue)                  │
           │       หน้าจอที่ผู้ใช้เห็น + คลิก / กรอกข้อมูล           │
           └──────────────┬──────────────────────▲──────────────────┘
                          │                      │
                   HTTP Request            JSON Response
                   (GET/POST/...)          ({ success, data })
                          │                      │
           ┌──────────────▼──────────────────────┴──────────────────┐
           │                   Backend (Express)                    │
           │                        │                              │
           │    ┌───────────────────┼───────────────────┐           │
           │    │   1. Middleware (ตรวจ token, rate limit, etc.)   │
           │    │   2. Routes (หา controller ที่ตรงกับ URL)        │
           │    │   3. Controller (ทำงานจริง คุยกับ DB)            │
           │    └───────────────────┼───────────────────┘           │
           └──────────────┬────────┴────────▲──────────────────────┘
                          │                 │
                     Query/Find         Data/Result
                    (find, create)      (documents)
                          │                 │
           ┌──────────────▼─────────────────┴──────────────────────┐
           │                    MongoDB                             │
           │                ฐานข้อมูล (users, products, orders)     │
           └───────────────────────────────────────────────────────┘
```
