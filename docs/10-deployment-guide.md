# 🚀 คู่มือ Deploy โปรเจกต์ (สำหรับมือใหม่)

> **เขียนสำหรับคนที่ไม่เคย deploy มาก่อน** — อ่านละเข้าใจแน่นอน

---

## 1. 🏗️ ภาพรวม — deploy แล้ว architecture เป็นยังไง

ก่อน deploy เรารันทุกอย่างในเครื่องตัวเอง (localhost) แต่หลัง deploy แล้วโค้ดจะไปอยู่บน server ของคนอื่น แล้วคนทั้งโลกเข้าใช้งานได้

นี่คือรูปที่เห็นภาพรวมของระบบหลังจาก deploy แล้ว:

```
┌──────────────────────────────────────────────────────────────────┐
│                        INTERNET                                  │
└────┬──────────────────────────────┬──────────────────────────────┘
     │                              │
     ▼                              ▼
┌────────────────────┐    ┌────────────────────┐
│                    │    │                    │
│     Vercel         │    │      Render        │
│  (Frontend)        │    │   (Backend)        │
│                    │    │                    │
│  React/Vue App     │    │  Express Server    │
│  URL: group5-      │    │  URL: group5-      │
│  ecommerce.vercel  │    │  backend.onrender  │
│  .app              │    │  .com              │
│                    │    │                    │
│  ┌──────────────┐  │    │  ┌──────────────┐  │
│  │ Frontend code │  │    │  │ API Routes   │  │
│  │ (Vite/React)  │  │    │  │ (Express)    │  │
│  └──────────────┘  │    │  └──────┬───────┘  │
└────────────────────┘    └─────────┼──────────┘
                                    │
                                    ▼
                           ┌────────────────────┐
                           │                    │
                           │   MongoDB Atlas    │
                           │   (Cloud Database) │
                           │                    │
                           │  MONGODB_URI:      │
                           │  mongodb+srv://... │
                           │                    │
                           └────────────────────┘
```

### สรุปสั้นๆ

| Component | อยู่ที่ไหน | ทำหน้าที่ |
|-----------|-----------|----------|
| **Frontend** (React/Vue) | Vercel | แสดงหน้าเว็บ ส่ง request ไปหา backend |
| **Backend** (Express + Node.js) | Render | รับ request จาก frontend, เชื่อมต่อ database |
| **Database** (MongoDB) | MongoDB Atlas | เก็บข้อมูล user, product, order ฯลฯ |

---

## 2. แนวคิดสำคัญ — ทำความเข้าใจก่อน deploy

### 2.1 localhost vs production URL

| ตอนพัฒนา (local) | หลัง deploy (production) |
|---|---|
| `http://localhost:5173` (frontend) | `https://group5-ecommerce-sprint2.vercel.app` |
| `http://localhost:3000` (backend) | `https://group5-ecommerce-backend-sprint3.onrender.com` |

- **localhost** = เครื่องเราเอง เปิดใช้แค่ตอนเขียนโค้ด
- **Production URL** = ที่อยู่จริงบนอินเทอร์เน็ต คนอื่นเข้าได้

### 2.2 Environment Variable (process.env)

คือค่าที่ใช้ตั้งค่าโปรแกรม เวลาเรารัน local เรามีไฟล์ `.env` ไว้เก็บของพวกนี้:

```
MONGODB_URI=mongodb://localhost:27017/group5_ecommerce
JWT_SECRET=mysecret123
```

แต่พอ deploy ขึ้น Render แล้ว **เราไม่มีไฟล์ .env อีกแล้ว** เพราะโค้ดไปอยู่บน server Render

ดังนั้นเราต้องใส่ Environment Variables ผ่าน Dashboard ของ Render แทน (ดูขั้นตอนที่ 3)

### 2.3 CORS

CORS คือระบบความปลอดภัยของ browser ที่ป้องกันไม่ให้เว็บอื่นเรียก API ของเราได้

- **ตอน local**: Backend อนุญาตเฉพาะ `http://localhost:5173`
- **หลัง deploy**: ต้องเปลี่ยนเป็น URL จริงของ Vercel เช่น `https://group5-ecommerce-sprint2.vercel.app`

ในไฟล์ `cors.config.js`:

```js
origin: [
    "http://localhost:5173",                          // ตอน local
    "https://group5-ecommerce-sprint2.vercel.app",    // หลัง deploy
    "http://localhost:3000"                           // backend เอง
],
credentials: true
```

### 2.4 sameSite cookie

เวลาส่ง cookie ไปกับ request:

- **localhost (development)**: ใช้ `sameSite: "lax"` ได้
- **Production (frontend กับ backend คนละ domain)**: ต้องใช้ `sameSite: "none"` และ `secure: true`

ในโค้ด Express:

```js
// ตอน local
res.cookie("accessToken", token, {
    httpOnly: true,
    sameSite: "lax",
    secure: false,
});

// ตอน production
res.cookie("accessToken", token, {
    httpOnly: true,
    sameSite: "none",    // เปลี่ยนเป็น "none"
    secure: true,        // ต้องเป็น true เพราะใช้ HTTPS
});
```

หรือเขียนแบบตรวจสอบ environment:

```js
res.cookie("accessToken", token, {
    httpOnly: true,
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    secure: process.env.NODE_ENV === "production",
});
```

---

## 3. 🚀 ขั้นตอนการ Deploy Backend ไป Render

> **Render** คือบริการที่เอาไว้ host backend (Express, Node.js) แบบฟรี

### Step 1: เตรียมโค้ด

ก่อน push ขึ้น GitHub ให้เช็ค 3 อย่างนี้ก่อน:

**✅ 1. .env อยู่ใน .gitignore**

เปิดไฟล์ `.gitignore` แล้วต้องมีบรรทัดนี้:

```
.env
```

เช็คอีกทีว่าไม่มี `.env` ใน commit โดยใช้:

```
git status
```

**✅ 2. package.json มี start script**

เปิด `package.json` ดูใต้ `"scripts"`:

```json
"scripts": {
    "start": "node src/server.js",
    "dev": "nodemon src/server.js"
}
```

ถ้ายังไม่มี start script ให้เพิ่มเข้าไป

**✅ 3. package.json มี engines field**

เพิ่มตรงส่วนนี้ข้างล่าง `"scripts"`:

```json
"engines": {
    "node": "18.x"
}
```

เพื่อบอก Render ว่าใช้ Node.js version ไหน

### Step 2: Push ไป GitHub

เปิด terminal ในโฟลเดอร์ backend แล้วรัน:

```
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin <URL ของ repository>
git push -u origin main
```

> **<URL ของ repository>** ได้จาก GitHub → กด New Repository → แล้วก็อป URL มา
> เช่น `https://github.com/group5/backend.git`

### Step 3: สร้าง Web Service ใน Render

ทำตามขั้นตอนนี้:

```
1. เปิด browser ไปที่ https://dashboard.render.com
2. กดปุ่ม "New +" → เลือก "Web Service"
3. เลือก "Connect GitHub repository"
4. กด "Configure GitHub" เพื่อให้ Render เชื่อมกับ GitHub
5. เลือก repository backend ที่เรา push ไว้
6. ตั้งค่าต่างๆ ตามตารางด้านล่าง
```

| ช่อง | ค่าที่ต้องใส่ |
|------|-------------|
| Name | `group5-ecommerce-backend` |
| Region | `Singapore` (ใกล้ไทยที่สุด = เร็วสุด) |
| Branch | `main` |
| Runtime | `Node` |
| Build Command | `npm install` |
| Start Command | `node src/server.js` |
| Plan | `Free` |

### Step 4: เพิ่ม Environment Variables

กดปุ่ม **"Advanced"** แล้วกด **"Add Environment Variable"** ใส่ทีละตัว:

| Key | Value |
|-----|-------|
| `MONGODB_URI` | `mongodb+srv://<user>:<pass>@cluster.xxxxx.mongodb.net/group5_ecommerce?retryWrites=true&w=majority` |
| `JWT_SECRET` | `ข้อความลับยาวๆ เช่น aBcDeFgHiJkLmNoPqRsTuVwXyZ123456` |
| `NODE_ENV` | `production` |
| `PORT` | **(ไม่ต้องใส่ Render กำหนดให้อัตโนมัติ)** |

> **สำคัญ:** ถ้าใช้ MongoDB Atlas ต้องไปเพิ่ม IP `0.0.0.0/0` ใน Network Access ก่อน
>
> ภาพรวมการตั้งค่า Environment Variables ใน Render Dashboard:
>
> ```
> ┌─────────────────────────────────────────────────────┐
> │  Render Dashboard                                    │
> │  ─────────────────────────────                        │
> │                                                      │
> │  Environment Variables                               │
> │  ┌─────────────────────────────────────────────────┐ │
> │  │ Key                 │ Value                     │ │
> │  ├─────────────────────┼───────────────────────────┤ │
> │  │ MONGODB_URI         │ mongodb+srv://...         │ │
> │  │ JWT_SECRET          | aBcDeFgHiJkL...          │ │
> │  │ NODE_ENV            │ production                │ │
> │  └─────────────────────┴───────────────────────────┘ │
> │                                                      │
> │  [Save]  [Cancel]                                    │
> └─────────────────────────────────────────────────────┘
> ```

### Step 5: กด Deploy

1. กดปุ่ม **"Create Web Service"**
2. จะเห็น log สีขาวขึ้นเรื่อยๆ แสดงว่า Render กำลัง build
3. รอประมาณ 3-5 นาที
4. เมื่อขึ้นสถานะ **"Live"** แสดงว่า deploy สำเร็จ 🎉
5. Render จะให้ URL มา เช่น `https://group5-ecommerce-backend-sprint3.onrender.com`

### Step 6: เช็คว่า Backend ทำงาน

เปิด terminal แล้วรัน:

```
curl https://group5-ecommerce-backend-sprint3.onrender.com/
```

หรือเปิด browser ไปที่ URL นั้นเลย

ถ้าเห็นหน้า health check, welcome HTML, หรือ JSON response แสดงว่า Backend ทำงานแล้ว ✅

---

## 4. 🖥️ ขั้นตอนการ Deploy Frontend ไป Vercel

> **Vercel** คือบริการไว้ host frontend (React, Vue, Vite) แบบฟรี

### Step 1: อัปเดต URL Backend ในโค้ด Frontend

ก่อน deploy ต้องเปลี่ยน URL ที่ frontend ใช้เรียก backend

**📍 หาไฟล์ที่เก็บ API URL**

ในโปรเจกต์ Vite/React มักจะอยู่ที่:

- ไฟล์ `.env` หรือ `.env.development`
- หรือไฟล์ `src/config.js`, `src/api.js`

ตัวอย่าง `.env`:

```env
VITE_API_URL=https://group5-ecommerce-backend-sprint3.onrender.com
```

ในไฟล์ที่ import:

```js
// src/api.js
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";
```

**เปลี่ยนจาก:**

```
VITE_API_URL=http://localhost:3000/api
```

**เป็น:**

```
VITE_API_URL=https://group5-ecommerce-backend-sprint3.onrender.com
```

### Step 2: Push Frontend ไป GitHub

```
git add .
git commit -m "Update API URL to production"
git push
```

### Step 3: Deploy บน Vercel

ทำตามขั้นตอน:

```
1. เปิด browser ไปที่ https://vercel.com
2. กดปุ่ม "Add New" → "Project"
3. กด "Continue with GitHub"
4. เลือก repository frontend
5. Vercel จะ detect ว่ามันคือ Vite โดยอัตโนมัติ
6. ตรวจสอบค่าตั้งค่าให้ถูกต้อง
```

| ช่อง | ค่าที่ควรเป็น |
|------|-------------|
| Framework Preset | `Vite` (หรือ `React`) |
| Build Command | `npm run build` |
| Output Directory | `dist` |
| Root Directory | (ไม่ต้องใส่ ถ้า repo มีแต่ frontend) |

**กดปุ่ม "Environment Variables" แล้วเพิ่ม:**

| Key | Value |
|-----|-------|
| `VITE_API_URL` | `https://group5-ecommerce-backend-sprint3.onrender.com` |

### Step 4: กด Deploy

1. กด **"Deploy"**
2. รอประมาณ 1-2 นาที
3. Vercel จะให้ URL มา เช่น `https://group5-ecommerce-sprint2.vercel.app`
4. เปิด URL นั้นเลย ควรเห็นหน้าเว็บของเราแล้ว 🎉

### Step 5: อัปเดต CORS ใน Backend

กลับไปที่ไฟล์ `cors.config.js` ใน backend แล้วเพิ่ม URL Vercel เข้าไป:

```js
origin: [
    "http://localhost:5173",
    "http://localhost:3000",
    "https://group5-ecommerce-sprint2.vercel.app",  // เพิ่มอันนี้
],
credentials: true
```

แล้ว push ขึ้น GitHub:

```
git add .
git commit -m "Add Vercel URL to CORS"
git push
```

Render จะ detect การเปลี่ยนแปลงและ auto-deploy ใหม่ให้ ⏳

---

## 5. ⚠️ Express 5 + Mongoose 9 — version ใหม่ มีอะไรต่างไป

โปรเจกต์นี้ใช้ **Express 5** (`express: "^5.2.1"`) และ **Mongoose 9** (`mongoose: "^9.6.3"`) ซึ่งเป็น version ล่าสุดของทั้งสองตัว

#### Express 5 ต่างจาก Express 4 ยังไง?

| หัวข้อ | Express 4 (แบบเก่า) | Express 5 (อันนี้) |
|--------|-------------------|-------------------|
| `app.listen()` | รูปแบบเดิม | รูปแบบเดิม เหมือนกัน |
| **Error handling** | ต้องเขียน `catch` เองทุกครั้ง | error ที่ throw ใน async controller จะถูกส่งไป `next(error)` **อัตโนมัติ** |
| **Middleware** | `app.use()` | `app.use()` เหมือนเดิม |
| **Route params** | `req.params.id` | `req.params.id` เหมือนเดิม |

> **สิ่งที่ต้องรู้:** ถ้าไปเจอ tutorial เก่าที่ใช้ Express 4 → syntax ส่วนใหญ่ใช้ได้เหมือนกัน
> Express 5 ไม่มี breaking change ใหญ่ — แต่มีฟีเจอร์ใหม่ที่ทำให้ error handling ง่ายขึ้น

#### Mongoose 9 ต่างจาก Mongoose 8 ยังไง?

| หัวข้อ | Mongoose 8 (แบบเก่า) | Mongoose 9 (อันนี้) |
|--------|---------------------|-------------------|
| `connect()` | `mongoose.connect(uri)` | `mongoose.connect(uri)` เหมือนเดิม |
| **Schema / Model** | สร้างเหมือนเดิม | สร้างเหมือนเดิม |
| **`findByIdAndUpdate`** | รูปแบบเดิม | รูปแบบเดิม |
| **`save()`** | รูปแบบเดิม | รูปแบบเดิม |
| **Populate** | `.populate("field")` | `.populate("field")` เหมือนเดิม |

> **สิ่งที่ต้องรู้:** โปรเจกต์นี้ใช้ Mongoose 9 เข้ากันได้กับ MongoDB 8.x (Atlas version ปัจจุบัน)

#### เวลา deploy ต้องตั้งค่าอะไรพิเศษไหม?

**ไม่ต้อง!** 
- Express 5 และ Mongoose 9 ทำงานบน Node.js 18+ ได้ทันที
- Render และ Vercel รองรับ Node.js 18+ โดย default
- ไม่ต้องตั้งค่า engine เพิ่มเติม (package.json มี `"type": "module"` แล้ว)

```
ใน package.json:
  "type": "module",          ← ใช้ import/export ไม่ใช่ require
  "scripts": {
    "start": "node src/server.js",   ← Express 5 ใช้ node ธรรมดา
    "dev": "node --env-file=.env --watch src/server.js"  ← --watch = auto restart
  }
```

---

## 6. 🔄 Workflow — ภาพรวมการทำงานหลัง Deploy

```
         user (คนใช้) เปิด browser
                  │
                  ▼
         group5-ecommerce-sprint2.vercel.app
                  │
          (Vercel ส่งไฟล์ HTML/CSS/JS)
                  │
                  ▼
        Browser รัน React/Vue App
                  │
                  │ fetch /api/users/login
                  │ ไปที่ Render URL
                  ▼
         group5-ecommerce-backend-sprint3.onrender.com
                  │
          ┌───────┴───────┐
          │  Express Server │
          │  (Node.js)      │
          └───────┬───────┘
                  │
          ┌───────┴───────┐
          │  MongoDB Atlas │
          │  (Cloud DB)    │
          └───────────────┘
                  │
            ส่ง response กลับ
                  │
                  ▼
        Browser แสดงผลลัพธ์
```

### ลำดับเหตุการณ์ (ทีละขั้น):

```
1. user พิมพ์ URL → browser ไปขอไฟล์จาก Vercel
2. Vercel ส่งไฟล์ .html, .css, .js (ที่ build แล้ว) กลับมา
3. Browser รัน React → เห็นหน้า Login
4. user กรอก username/password → กด Login
5. React ส่ง fetch POST ไปที่ https://group5-ecommerce-backend-sprint3.onrender.com/api/users/login
6. Express server ที่ Render รับ request → เช็ค user ใน MongoDB Atlas
7. MongoDB ส่งข้อมูลกลับ → Express สร้าง JWT → ตอบกลับ
8. Browser ได้ token → เก็บใน cookie → ไปหน้า Home
```

---

## 7. ⚠️ ปัญหาที่เจอบ่อยตอน deploy

| ปัญหา | สาเหตุ | วิธีแก้ |
|-------|--------|--------|
| Render deploy fail แต่ local ใช้ได้ | Start command ผิด หรือไม่มีไฟล์ที่บอก | เช็ค `package.json` → `"start"` ต้องตรงกับ path จริง |
| Render build สำเร็จแต่เปิดเว็บไม่ติด | Port ผิด หรือ server ไม่ bind | Express ต้องใช้ `process.env.PORT` (Render กำหนดให้) ไม่ใช่ hardcode 3000 |
| API call แล้วได้ 503 | MongoDB Atlas ไม่ยอมให้เชื่อมต่อ | ไป Atlas → Network Access → Add IP `0.0.0.0/0` |
| Frontend เรียก API แล้วได้ CORS error | cors.config.js ยังมีแต่ localhost | เพิ่ม URL Render ใน `origin` array |
| Cookie ไม่ถูกส่งเวลา login | sameSite ผิด หรือ secure ผิด | ตั้ง sameSite = "none", secure = true สำหรับ production |
| Login ได้แต่ cookie ไม่มาติด request | Cookie domain ไม่ตรง หรือใช้ HTTP | เช็คว่า NODE_ENV = production, backend ใช้ HTTPS |
| แก้โค้ดแล้วแต่เว็บไม่เปลี่ยน | Vercel หรือ Render deploy ไม่ทัน | รอสักพัก หรือกด "Deploy" manual |
| Frontend ขึ้น white screen ไม่มีอะไร | API URL ใน .env ผิด หรือ build error | เช็ค VITE_API_URL, ดู log ใน Vercel Dashboard |
| MongoDB Atlas connection error | URL หรือ password ผิด | เช็ค MONGODB_URI ใน Render Environment Variables |

### ปัญหาที่พบบ่อยที่สุด: CORS Error

ถ้าเจอ error แบบนี้ใน console ของ browser:

```
Access to fetch at 'https://group5-ecommerce-backend-sprint3.onrender.com/api/...'
from origin 'https://group5-ecommerce-sprint2.vercel.app'
has been blocked by CORS policy
```

**วิธีแก้:** ไปเพิ่ม URL Vercel ใน `cors.config.js` ของ backend แล้ว push ใหม่

```js
origin: [
    "https://group5-ecommerce-sprint2.vercel.app",  // ต้องมีอันนี้
    "http://localhost:5173",
]
```

### ปัญหาที่พบบ่อย: Cookie ไม่ติด

ถ้า login สำเร็จแต่ cookie ไม่ถูกส่งไปกับ request ถัดไป:

**สาเหตุ:** sameSite ผิด

**เช็คโค้ดที่ตั้ง cookie:**
- ต้องใช้ `sameSite: "none"` (ไม่ใช่ "lax" หรือ "strict")
- ต้องใช้ `secure: true`

ที่ถูกต้องสำหรับ production:

```js
res.cookie("accessToken", token, {
    httpOnly: true,
    sameSite: "none",
    secure: true,
    maxAge: 60 * 60 * 1000,
});
```

---

## 7. 🎯 Checklist ก่อน Deploy จริง

ใช้ checklist นี้เช็คก่อน deploy ทุกครั้ง:

```
[ ] 1. .env อยู่ใน .gitignore (ห้ามเผลอ push secrets ขึ้น GitHub)

[ ] 2. cors.config.js มี production URLs ของ Vercel แล้ว

[ ] 3. package.json มี start script ที่ถูกต้อง ("node src/server.js")

[ ] 4. package.json มี engines field ("node": "18.x")

[ ] 5. Render Environment Variables ครบถ้วน:
      MONGODB_URI, JWT_SECRET, NODE_ENV

[ ] 6. MongoDB Atlas whitelist IP แล้ว (0.0.0.0/0)

[ ] 7. Frontend VITE_API_URL ชี้ไปที่ Render URL จริง

[ ] 8. sameSite cookie ใช้ "none" ตอน production

[ ] 9. Build frontend ผ่านก่อน push (npm run build)

[ ] 10. เช็คว่า backend ทำงานได้ด้วย curl หรือ browser
```

---

## 8. 📝 วิธีอัปเดตโค้ดหลังจาก Deploy แล้ว

ข้อดีของ Render และ Vercel คือ **auto-deploy** — แค่ push ขึ้น GitHub มันก็ deploy ให้เอง

### ขั้นตอน:

```
แก้ไขโค้ด (backend หรือ frontend)
        │
        ▼
git add .
git commit -m "อะไรที่แก้ไป"
        │
        ▼
git push
        │
        ▼
Render หรือ Vercel detect การเปลี่ยนแปลง
        │
        ▼
auto-deploy ให้อัตโนมัติ (ใช้เวลา 2-3 นาที)
        │
        ▼
เปิดเว็บเช็คว่าเปลี่ยนแล้ว 🎉
```

### ถ้าไม่ auto-deploy (กรณีฉุกเฉิน):

**Deploy ใหม่บน Render:**
1. ไปที่ https://dashboard.render.com
2. เลือก Web Service
3. กดปุ่ม "Manual Deploy" → "Deploy latest commit"

**Deploy ใหม่บน Vercel:**
1. ไปที่ https://vercel.com/dashboard
2. เลือก Project
3. กด "Redeploy"

---

## 9. 🧪 สร้างข้อมูลทดสอบ (Seed Data) หลัง Deploy

หลังจาก deploy backend เสร็จ ต้องมี user ในระบบถึงจะทดสอบได้:

```bash
# 1. SSH เข้า Render Shell (หรือรันผ่าน terminal)
# Render ไม่มี SSH ฟรี — ใช้วิธีส่ง request ผ่าน API โดยตรง

# 2. ถ้าต้องการ seed ข้อมูล → รันผ่าน API โดยสร้าง request ไปยัง endpoint
# หรือใช้ curl จากเครื่อง本地 ส่งไปที่ Render URL:

# Step 1: สมัคร admin
curl -X POST https://group5-ecommerce-backend-sprint3.onrender.com/api/users \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","email":"admin@admin.com","password":"admin12345","tel":"090-000-0000","role":"admin","address":[{"label":"Office","recieveName":"Admin","recieveAddress":"99/99 Admin Building","recieveTel":"090-000-0000","isDefault":true}]}'

# Step 2: สมัคร user ทดสอบ
curl -X POST https://group5-ecommerce-backend-sprint3.onrender.com/api/users \
  -H "Content-Type: application/json" \
  -d '{"username":"john_doe","email":"john@example.com","password":"password123","tel":"081-111-1111","address":[{"label":"Home","recieveName":"John","recieveAddress":"123 Bangkok","recieveTel":"081-111-1111","isDefault":true}]}'
```

**ทางเลือก:** รัน seed script ก่อน deploy (ตอน local) แล้วค่อย push ขึ้น GitHub:

```bash
# 1. ตอน local: รัน seed
npm run userseed

# 2. push ขึ้น GitHub
git add .
git commit -m "Add seed data"
git push

# 3. Render จะ auto-deploy อีกครั้ง
# ข้อมูล user จะอยู่ใน MongoDB เรียบร้อยแล้ว 🎉
```

**ข้อมูลล็อกอินสำหรับทดสอบ:**

| ระดับ | Email | Password |
|-------|-------|----------|
| **Admin** 🛡️ | `admin@admin.com` | `admin12345` |
| **User** 👤 | `john@example.com` | `password123` |
| **User** 👤 | `harry@example.com` | `password123` |

---

## 10. 💰 ค่าใช้จ่าย

| บริการ | แผนที่ใช้ | ค่าใช้จ่าย | รายละเอียด |
|--------|----------|-----------|-----------|
| **Render** | Free (Web Service) | **ฟรี** | 750 ชม./เดือน (พอรัน 24/7 ได้ แต่ถ้าเกินจะ sleep) |
| **Vercel** | Free (Hobby) | **ฟรี** | 100 GB bandwidth, ไม่จำกัดโปรเจกต์ |
| **MongoDB Atlas** | M0 (Free Tier) | **ฟรี** | 512 MB storage ตลอดชีพ |

### ข้อควรรู้เรื่อง Free Tier ของ Render:

- Render Free tier จะ **sleep** (ปิด) web service ถ้าไม่มี request เข้ามา 15 นาที
- เวลามี request เข้ามาใหม่ จะใช้เวลา **30-60 วินาที** ในการ wake up
- ถ้าอยากให้ไม่ sleep ต้องอัปเกรดเป็น Starter ($7/เดือน) หรือ Professional

---

## 11. 🔗 URLs ที่ควรรู้หลัง deploy

| อะไร | URL |
|------|-----|
| **Backend API** | `https://group5-ecommerce-backend-sprint3.onrender.com` |
| **Frontend เว็บไซต์** | `https://group5-ecommerce-sprint2.vercel.app` |
| **MongoDB Atlas Console** | `https://cloud.mongodb.com` |
| **Render Dashboard** | `https://dashboard.render.com` |
| **Vercel Dashboard** | `https://vercel.com/dashboard` |
| **GitHub Repository (Backend)** | `https://github.com/group5/backend` |
| **GitHub Repository (Frontend)** | `https://github.com/group5/frontend` |

---

## 🏁 สรุป 3 ขั้นตอนหลัก

```
1. Deploy Backend (Express + MongoDB) → Render
    ├── เช็ค start script และ .gitignore
    ├── Push ขึ้น GitHub
    └── สร้าง Web Service ใน Render + ใส่ Environment Variables

2. Deploy Frontend (React/Vite) → Vercel
    ├── เปลี่ยน VITE_API_URL เป็น Render URL
    ├── Push ขึ้น GitHub
    └── Import project ใน Vercel

3. เชื่อมต่อทั้งคู่
    ├── อัปเดต CORS ใน backend ให้มี Vercel URL
    └── เช็คว่า login, cookie, API calls ใช้งานได้
```

ทำครบ 3 ขั้นตอนนี้แล้วเว็บเราก็จะพร้อมให้คนทั้งโลกใช้ได้แล้ว 🎉
