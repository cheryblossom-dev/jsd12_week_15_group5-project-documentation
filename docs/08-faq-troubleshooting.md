# FAQ & Troubleshooting สำหรับมือใหม่หัดเขียน Backend

> เล่มนี้เขียนสำหรับคนที่ **ไม่เคยเขียน backend มาก่อนเลย**  
> ใช้ภาษาไทยง่าย ๆ อุปมาอุปไมย และรูปภาพ ASCII ช่วยให้เห็นภาพ

---

## สารบัญ

- [FAQ พื้นฐาน](#1-faq-พื้นฐาน)
- [Troubleshooting — ปัญหาที่พบบ่อย](#2-troubleshooting--ปัญหาที่พบบ่อย)
- [เช็คลิสต์ก่อน deploy จริง](#3-เช็คลิสต์ก่อน-deploy-จริง)
- [ขั้นตอนการ debug — "เจอ error แล้วทำไงต่อ"](#4-ขั้นตอนการ-debug--เจอ-error-แล้วทำไงต่อ)

---

## 1. FAQ พื้นฐาน

---

### Q: backend คืออะไร ต่างจาก frontend ยังไง

**Backend** คือส่วนที่ทำงานอยู่ **หลังบ้าน** — คอยคิดคำนวณ เก็บข้อมูล ตรวจสอบความถูกต้อง  
**Frontend** คือส่วนที่ผู้ใช้ **เห็นและโต้ตอบด้วย** — ปุ่ม ฟอร์ม รูปภาพ

```
┌─────────────────────────────────────────────────────┐
│                   USER                              │
└────────────────────┬────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────┐
│  FRONTEND (React/Vue/HTML)                          │
│  👀 สวยงาม มีสีสัน โต้ตอบกับ user                  │
│  เรียก API → ได้ JSON → เอาไปแสดง                   │
└────────────────────┬────────────────────────────────┘
                     │  HTTP Request (POST /api/login)
                     ▼
┌─────────────────────────────────────────────────────┐
│  BACKEND (Node.js + Express)                        │
│  🛠️ ตรวจสอบ username/password                      │
│  🔐 สร้าง JWT Token                                 │
│  💾 บันทึก/อ่านข้อมูลจาก Database                    │
└────────────────────┬────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────┐
│  DATABASE (MongoDB)                                 │
│  🗄️ เก็บข้อมูล user, product, order                 │
└─────────────────────────────────────────────────────┘
```

**ง่าย ๆ**: Frontend = พนักงานต้อนรับที่ยิ้มแย้ม, Backend = พนักงานในครัวที่ทำกับข้าว, Database = ตู้เย็น

---

### Q: API คืออะไร อธิบายให้เด็ก 5 ขวบฟัง

**API** (Application Programming Interface) คือ **คนส่งอาหาร** ระหว่าง Frontend กับ Backend

```
คุณ (User) นั่งอยู่ที่โต๊ะ (Frontend)
         │
         │ "ขอข้าวผัดกุ้งหน่อย"
         ▼
พนักงานเสิร์ฟ (API)
         │
         │ ส่งออเดอร์ไปที่ครัว
         ▼
ครัว (Backend) → เปิดตู้เย็น (Database) → หยิบวัตถุดิบ → ทำข้าวผัดกุ้ง
         │
         │ พนักงานเสิร์ฟเอาข้าวผัดกุ้งกลับมา
         ▼
คุณได้กินข้าวผัดกุ้ง 🍛
```

- **API** = พนักงานเสิร์ฟ (ไม่ต้องลุกไปถึงครัว)
- **Request** = ออเดอร์ ("ขอข้าวผัดกุ้ง")
- **Response** = อาหารที่ได้กลับมา (JSON)
- **Endpoint** = เมนูในร้าน (`/api/login`, `/api/products`)

---

### Q: JWT token คืออะไร คุยกับ cookie ยังไง

**JWT** (JSON Web Token) คือ **บัตรพนักงาน** ที่ backend ออกให้เมื่อคุณล็อกอินสำเร็จ

```
ล็อกอินด้วย email + password
         │
         ▼
┌─── SERVER ──────────────────────────────────┐
│  ตรวจสอบว่าถูกต้อง                           │
│  สร้าง JWT Token ────── มีข้อมูล user id     │
│                       มีวันหมดอายุ          │
│                       มีลายเซ็นของ server   │
└──────────────────────┬──────────────────────┘
                       │ ส่ง JWT กลับไป
                       ▼
┌─── CLIENT ──────────────────────────────────┐
│  เก็บ JWT ไว้ใน cookie หรือ localStorage    │
│  เวลาเรียก API → แนบ token ไปทุกครั้ง       │
│  Server เห็น token → รู้ว่าเป็นใคร          │
└─────────────────────────────────────────────┘
```

**เปรียบเทียบ:**

| ของจริง | เหมือนกับ |
|---------|----------|
| JWT Token | บัตรพนักงานที่มีรูปถ่าย + ลายเซ็น |
| Cookie | กระเป๋าใส่บัตร ( browser เก็บให้เอง ) |
| Login | ไป HR เพื่อทำบัตร |
| Logout | คืนบัตร |
| Token หมดอายุ | บัตรหมดอายุ ต้องต่ออายุ |

**JWT vs Cookie:**

- **JWT** = ตัวบัตร (ข้อมูล)
- **Cookie** = วิธีส่งบัตร (พาหนะ)

ในโปรเจกต์นี้: เวลาล็อกอิน Backend จะสร้าง JWT → ใส่ลงใน Cookie → ส่งกลับไป Browser  
Browser จะส่ง Cookie กลับมาทุกครั้งที่เรียก API โดยอัตโนมัติ

---

### Q: MongoDB Atlas คืออะไร ต้องใช้ไหม

**MongoDB Atlas** คือ **Google Drive สำหรับ Database**

```
ไม่ใช้ Atlas (local)              ใช้ Atlas (cloud)
┌──────────────────┐            ┌──────────────────┐
│ Database อยู่ใน   │            │ Database อยู่บน   │
│ เครื่องเราเอง      │            │ cloud ของ MongoDB  │
│                   │            │                   │
│ 👍 ไม่ต้องใช้เน็ต  │            │ 👍 เปิดที่ไหนก็ได้ │
│ 👎 ปิด laptop     │            │ 👎 ต้องมีอินเทอร์เน็ต│
│    = DB หาย      │            │ 👎 ฟรีแค่ 512 MB   │
│ 👎 เพื่อนช่วยไม่ได้│            │ 👍 เพื่อนช่วย debug │
└──────────────────┘            └──────────────────┘
```

**ต้องใช้ไหม?**
- **ตอนเรียน/ทำเล่น**: ใช้ในเครื่อง local ก็พอ (MongoDB Community)
- **ตอน deploy จริง**: **จำเป็น** เพราะ server บน cloud (Render) ไม่มี MongoDB ติดเครื่อง
- **ตอนทำโปรเจกต์กลุ่ม**: ใช้ Atlas ดีกว่า — เพื่อนทุกคนจะได้ใช้ DB ตัวเดียวกัน

---

### Q: POST กับ GET ต่างกันยังไง

**ง่ายที่สุด:**

| | GET | POST |
|---|---|---|
| เหมือน | ขอเมนูดู | สั่งกับข้าว |
| ใช้ตอน | อยากเห็นข้อมูล | อยากสร้าง/ส่งข้อมูล |
| ข้อมูลซ่อน | โผล่ใน URL | อยู่ใน body (ซ่อน) |
| สั่งกี่ครั้งก็ได้ | เหมือนเดิม (safe) | สร้างใหม่ทุกครั้ง |
| ตัวอย่าง | `GET /api/products` | `POST /api/users` |
| | `GET /api/users/123` | `POST /api/login` |

**อุปมา:**

```
GET   = มองผ่านหน้าต่างร้าน → เห็นของในร้าน (READ อย่างเดียว)
POST  = เข้าไปในร้านแล้วบอกพนักงาน → "ผมอยากเพิ่มเมนูนี้" (CREATE)
PUT   = "ช่วยเปลี่ยนอันนี้เป็นอย่างอื่นหน่อย" (UPDATE)
DELETE = "เอาอันนี้ออกไป" (DELETE)
```

---

### Q: Error 401, 403, 404, 500 หมายถึงอะไร

```
401 ── "คุณคือใคร?" ── ยังไม่ได้ล็อกอิน
       🔓 ต้อง login ก่อน

403 ── "คุณไม่มีสิทธิ" ── ล็อกอินแล้ว แต่ไม่ใช่ admin
       🚫 แม้จะรู้จักคุณ แต่คุณเข้าห้องนี้ไม่ได้

404 ── "ไม่เจอของที่คุณหา" ── URL ผิด หรือข้อมูลถูกลบ
       🔍 หาของในตู้เย็นแล้วไม่เจอ

500 ── "เซิร์ฟเวอร์พัง" ── backend error (backend ปวดหัว)
       💥 ครัวไฟไหม้ — ไม่ใช่ความผิดคุณ

400 ── "คุณส่งข้อมูลผิด" ── ลืมส่ง email หรือส่งผิด format
       ❌ สั่งข้าวผัดกุ้งแต่บอกเป็น "fried.rice" พนักงานไม่เข้าใจ

429 ── "เรียกเร็วเกินไป" ── ส่ง request ถี่เกินไป
       ⏱️ กดกริ่งรัว ๆ ครัวรับไม่ไหว
```

---

## 2. Troubleshooting — ปัญหาที่พบบ่อย

---

### 🔴 ปัญหาที่ 1: Server ไม่ติด

**อาการ:** `npm run dev` แล้ว error หรือ ไม่มีอะไรเกิดขึ้น

| สาเหตุ | วิธีเช็ค | วิธีแก้ |
|--------|---------|--------|
| ลืม `npm install` | ดูว่าโฟลเดอร์ `node_modules` มีไหม | `npm install` |
| Port ซ้ำ | ดู error "port already in use" หรือ "EADDRINUSE" | เปลี่ยน `PORT` ใน `.env` หรือ Kill process เดิม |
| Node.js version ไม่ถึง | `node --version` ต้อง 18+ | โหลด Node.js 18+ จาก [nodejs.org](https://nodejs.org) |
| Path ไม่ถูก | `pwd` ว่าเราอยู่ในโปรเจกต์ที่ถูกต้องไหม | `cd` ไปที่โฟลเดอร์ที่มี `package.json` |
| ลืมสร้าง `.env` | `ls` ดูว่ามีไฟล์ `.env` ไหม | คัดลอกจาก `.env.example` หรือตั้งค่าใหม่ |

**เช็คด่วน:**
```bash
# 1. เช็ค node version
node --version

# 2. เช็ค node_modules
ls node_modules | head -5

# 3. เช็ค .env
cat .env

# 4. รันอีกครั้ง
npm run dev
```

---

### 🔴 ปัญหาที่ 2: ติด MongoDB ไม่ได้

**อาการ:** MongoDB Connection Failed 🔴

| สาเหตุ | วิธีเช็ค | วิธีแก้ |
|--------|---------|--------|
| `.env` ไม่มี `MONGODB_URI` | เปิดไฟล์ `.env` ดู มี `MONGODB_URI=` ไหม | เพิ่ม `MONGODB_URI=connection_string_ของคุณ` |
| IP ไม่ได้ Whitelist | เข้า Atlas → Network Access → ดู IP list | Add IP `0.0.0.0/0` (หรือ IP จริงของคุณ) |
| Password Atlas ผิด | เช็ค connection string ว่า password ถูกต้องไหม | สร้าง connection string ใหม่จาก Atlas |
| ชื่อ DB ผิด | เช็ค `dbName` ในไฟล์ `mongoDB.js` | แก้เป็นชื่อที่ถูกต้อง |
| Cluster อยู่ใน Stopped state | ดูที่ Atlas → Clusters → Status ถ้าเป็น Paused | Resume Cluster |

**วิธีเช็ค connection string:**
```
mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/<dbName>?retryWrites=true&w=majority
               ↑         ↑                           ↑
            ชื่อ user   password                    ชื่อ database
```

> ⚠️ **ข้อควรระวัง:** ห้าม Push `.env` ขึ้น GitHub! ถ้า Password รั่ว → ลบ user ใน Atlas แล้วสร้างใหม่

---

### 🔴 ปัญหาที่ 3: ล็อกอินไม่ได้

**อาการ:** `POST /api/users/login` ได้ 401

| สาเหตุ | วิธีเช็ค | วิธีแก้ |
|--------|---------|--------|
| email ยังไม่สมัคร | ลอง `POST /api/users` เพื่อสมัครก่อน | ไปที่ route register แล้วสมัคร |
| password ผิด | ดูว่า request body มี `password` ถูกต้องไหม | เช็คใน Postman / Frontend ว่าส่ง field ถูก |
| `JWT_SECRET` ไม่ตรง | ดูใน `.env` ว่ามีค่า `JWT_SECRET` ไหม | ตั้งค่า `JWT_SECRET=somethingsupersecret` |
| Cookie ไม่ได้ส่ง | เปิด DevTools → Application → Cookies มี cookie ไหม | ถ้าไม่มี → กลับไปล็อกอินใหม่ |
| Token หมดอายุ | เช็คว่าล็อกอินนานเกิน 1 ชม. แล้วหรือยัง | ล็อกอินใหม่ |

**ทดสอบด้วย Postman:**

```javascript
// 1. สมัครสมาชิก
POST http://localhost:3000/api/users
Body (JSON): {
  "email": "test@test.com",
  "password": "123456",
  "name": "ทดสอบ"
}

// 2. ล็อกอิน → ดูว่ามี cookie ส่งกลับมาไหม
POST http://localhost:3000/api/users/login
Body (JSON): {
  "email": "test@test.com",
  "password": "123456"
}

// 3. เรียก API ที่ต้องล็อกอิน
GET http://localhost:3000/api/users/me
```

---

### 🔴 ปัญหาที่ 4: CORS Error

**อาการ:** Browser บอก "Blocked by CORS policy"

```
Access to fetch at 'http://localhost:3000/api/login'
from origin 'http://localhost:5173' has been blocked by CORS policy
```

| สาเหตุ | วิธีเช็ค | วิธีแก้ |
|--------|---------|--------|
| Frontend URL ไม่อยู่ใน origin | เปิดไฟล์ `cors.config.js` หรือ `server.js` → ดู `origin` array | เพิ่ม URL frontend เข้าไป เช่น `http://localhost:5173` |
| ส่ง Cookie ไม่ได้ | ดูว่า frontend ใช้ `credentials: true` หรือยัง | ต้องมี `credentials: true` ทั้งสองฝั่ง |
| CORS middleware ไม่ถูกเรียก | ดูว่า `app.use(cors(...))` อยู่ก่อน routes | ขยับ `app.use(cors(...))` ขึ้นไปก่อน routes |

**ตัวอย่างการตั้งค่า CORS:**

```javascript
// server.js หรือ cors.config.js
const corsOptions = {
  origin: [
    'http://localhost:5173',  // ✅ dev frontend
    'https://your-app.vercel.app' // ✅ production frontend
  ],
  credentials: true,            // ✅ อนุญาตให้ส่ง cookie
};

app.use(cors(corsOptions));
```

---

### 🔴 ปัญหาที่ 5: Token expired หรือ invalid

**อาการ:** API ที่ต้องล็อกอินตอบ 401

| สาเหตุ | วิธีเช็ค | วิธีแก้ |
|--------|---------|--------|
| Token หมดอายุ | ล็อกอินนานเกินไปหรือยัง (default JWT มัก 1 ชม.) | ล็อกอินใหม่ |
| ไม่มี Cookie | เปิด DevTools → Application → Cookies → ดูว่ามี `accessToken` ไหม | ถ้าไม่มี → เรียก login ก่อน |
| Cookie มีแต่ไม่ถูกส่ง | DevTools → Network → ดู Headers ของ request มี `Cookie:` หรือไม่ | เช็ค `credentials: 'include'` ใน frontend |
| JWT ดันถูกลบ | localStorage / cookies ถูกล้าง | login ใหม่ |

**เช็ค token ใน DevTools:**

```
Chrome DevTools:
  → Application Tab
    → Cookies
      → http://localhost:3000
        → ถ้ามี cookie ชื่อ "accessToken" → แสดงว่า login สำเร็จ
        → ถ้าไม่มี → login ไม่สำเร็จ
```

---

### 🔴 ปัญหาที่ 6: Deployment ล้มเหลว

**อาการ:** Render deploy fail หรือขึ้น error

| สาเหตุ | วิธีเช็ค | วิธีแก้ |
|--------|---------|--------|
| Build command ผิด | ดู Log ใน Render Dashboard ตอน Build | ตั้งเป็น `npm install` (หรือ `npm ci`) |
| Start command ผิด | ดู Log "npm start" ไม่ตรงกับไฟล์หลัก | ตั้งเป็น `node src/server.js` |
| Environment variable ไม่ได้ใส่ | Render Dashboard → Environment → มีครบไหม | เพิ่ม `.env` variables ทุกตัว (MONGODB_URI, JWT_SECRET ฯลฯ) |
| PORT ไม่ได้ใช้ `process.env` | เช็คโค้ด `app.listen(PORT)` ว่าใช้ `process.env.PORT` หรือยัง | Render กำหนด PORT ให้เอง ต้องใช้ `process.env.PORT` |
| MongoDB Atlas ไม่ยอมเชื่อม | เช็ค Network Access ใน Atlas | Whitelist `0.0.0.0/0` |
| Node version ไม่รองรับ | ดู Build Log "SyntaxError" | ใน Render → เลือก Node version 18+ |

**Render Dashboard เช็คลิสต์:**

```
1. Build Command → npm install
2. Start Command → node src/server.js
3. Node Version → 18 or 20
4. Environment Variables:
   - MONGODB_URI = mongodb+srv://...
   - JWT_SECRET = อะไรก็ได้ที่ยาว ๆ
   - NODE_ENV = production
```

---

## 3. เช็คลิสต์ก่อน deploy จริง

```markdown
[ ] .env มีค่าครบ (MONGODB_URI, JWT_SECRET, NODE_ENV=production)
[ ] CORS origin มี URL จริง (ไม่ใช่ localhost)
[ ] .env อยู่ใน .gitignore (ห้าม push ขึ้น GitHub!)
[ ] PORT รันผ่าน process.env.PORT (Render กำหนด port เอง)
[ ] sameSite cookie ใช้ "none" (เพราะ frontend/backend คนละ domain)
[ ] MongoDB Atlas whitelist IP 0.0.0.0/0
[ ] Routes ที่ต้องล็อกอินมี middleware verifyToken
[ ] Error handling middleware ครอบทุก route
```

**เช็ค .gitignore:**
```bash
# ต้องมีบรรทัดนี้ใน .gitignore
node_modules/
.env
```

---

## 4. ขั้นตอนการ debug — "เจอ error แล้วทำไงต่อ"

เมื่อเจอ Error อย่าตกใจ ทำตามแผนภูมินี้:

```
                    ┌─ เจอ Error ─┐
                         │
                         ▼
              อ่าน error message ก่อน
                         │
              ┌──────────┼──────────┐
              ▼          ▼          ▼
          error ชัดเจน   error ไม่ชัด   ไม่มี error
          (เช่น "email    (เช่น 500)    แต่ไม่ทำงาน
           is required")               (เช่น data ไม่ขึ้น)
              │          │              │
              ▼          ▼              ▼
          แก้ตามข้อความ   เปิด console   ดู Network Tab
          ที่ error บอก   log ใน Express   ใน browser
                         │              │
                         ▼              ▼
                    หา "🔴 Error     เช็ค response
                    caught:" ใน      data ว่ามี
                    terminal log     field อะไรบ้าง
                         │
                         ▼
                    Google error
                    message นั้น
                         │
                         ▼
                    ถ้ายังไม่หาย →
                    ถามเพื่อน / ChatGPT
```

**เคล็ดลับ Debug สำหรับมือใหม่:**

```javascript
// ถ้าอยากรู้ว่าโค้ดทำงานถึงตรงไหน → ใส่ console.log
console.log('🔵 มาถึง route login แล้ว');
console.log('🔵 request body:', req.body);
console.log('🔵 user ที่หาจาก DB:', user);
console.log('🔵 error ที่เกิดขึ้น:', err);
```

> **หลักการ:** อย่าเพิ่ง panic อ่าน error message ก่อน แล้วค่อย ๆ หาทีละขั้น  
> Error ทุกตัวมีสาเหตุ — มันแค่กำลังบอกว่าอะไรผิด

---

### 🔴 ปัญหาที่ 7: ล็อกอินจากมือถือไม่ได้ (Cookie ไม่ติด)

**อาการ:** 
- บน PC (Chrome) ล็อกอินได้ปกติ
- พอเปิดจากมือถือ (Chrome/Safari บน iOS หรือ Android) → ล็อกอินไม่ได้
- หรือ ล็อกอินผ่านได้ แต่เรียก API อื่นแล้วได้ 401
- หรือ Cookie ไม่ถูกเซฟในมือถือ

---

#### สาเหตุหลัก: SameSite Cookie

เบราว์เซอร์บนมือถือ (โดยเฉพาะ Safari iOS) **เข้มงวดกว่า Chrome PC** เรื่อง Cookie

```
สิ่งที่เกิดขึ้น:
─────────────────────────────────────────────────

Frontend บน Vercel (https://shop.vercel.app)
                     │
                     │ POST /api/users/login
                     ▼
Backend บน Render (https://backend.onrender.com)
                     │
                     │ สร้าง JWT → ใส่ใน Cookie
                     │ Set-Cookie: accessToken=xxx; SameSite=Lax
                     ▼
Browser บน PC Chrome:
  ✅ ยอมรับ Cookie (Chrome PC ใจดี)

Browser บนมือถือ Safari/Chrome iOS:
  ❌ ปิดกั้น Cookie เพราะ:
      - Frontend กับ Backend คนละ domain
      - SameSite=Lax ไม่อนุญาต cross-site
      - iOS Safari ปิด Third-Party Cookie โดยค่าเริ่มต้น
```

```
แผนภาพการทำงานของ SameSite:
─────────────────────────────

SameSite=Strict  ──  "เฉพาะคนในบ้านหลังเดียวกันเท่านั้น"
                     🔒 ถ้า link มาจากที่อื่น → ไม่ส่ง cookie

SameSite=Lax     ──  "รับคนนอกได้เฉพาะ link ธรรมดา"
                     🔒 POST request จากต่าง domain → ไม่ส่ง cookie

SameSite=None    ──  "ใครก็ได้เข้ามาได้"
                     ✅ ต้องใช้ HTTPS เท่านั้น (secure: true)
                     ✅ cross-domain login ถึงจะเวิร์ก
```

**ความต่างระหว่าง PC กับ มือถือ:**

| ปัจจัย | PC (Chrome) | มือถือ (Chrome iOS) | มือถือ (Safari iOS) |
|--------|-------------|---------------------|---------------------|
| Third-party cookie | ✅ เปิด | ✅ เปิด | ❌ **ปิดโดย default** |
| SameSite=Lax POST | ✅ ยังพอใช้ได้ | ❌ ไม่ส่ง cookie | ❌ ไม่ส่ง cookie |
| Local network test | ✅ localhost | ❌ ต้องใช้ IP จริง | ❌ ต้องใช้ IP จริง |
| HTTPS requirement | ⚠️ ไม่บังคับ | ✅ บังคับ | ✅ บังคับ |

---

#### วิธีแก้ไข (ต้องทำทั้งหมด 3 อย่าง)

**1. แก้ไข Backend — sameSite และ secure**

```javascript
// server.js
app.use(cookieParser(process.env.COOKIE_SECRET));

// เวลาสร้าง cookie ตอน login
res.cookie('accessToken', token, {
  httpOnly: true,         // ✅ ป้องกัน XSS
  secure: true,           // ✅ ต้องเป็น true ถ้าใช้ SameSite=None (ต้องมี HTTPS)
  sameSite: 'none',       // ✅ อนุญาต cross-site (frontend ≠ backend)
  maxAge: 60 * 60 * 1000  // 1 ชั่วโมง
});
```

> ⚠️ `secure: true` จะใช้ได้เฉพาะตอนที่ backend รันบน HTTPS (Render ให้ HTTPS อัตโนมัติ)  
> ถ้าทดสอบใน local (`http://localhost`) → ใช้ `secure: false, sameSite: 'lax'`  
> **ทางแก้:** เช็ค environment ก่อนส่ง cookie

```javascript
// วิธีเช็ค environment ก่อนตั้งค่า cookie
const isProduction = process.env.NODE_ENV === 'production';

res.cookie('accessToken', token, {
  httpOnly: true,
  secure: isProduction,        // production = true, local = false
  sameSite: isProduction ? 'none' : 'lax',
  maxAge: 60 * 60 * 1000
});
```

**2. แก้ไข Backend — CORS ต้องยอมรับทุก origin ที่ใช้จริง**

```javascript
// cors.config.js
const allowedOrigins = [
  'http://localhost:5173',                    // dev (PC)
  'http://localhost:3000',                    // dev (PC, ถ้าใช้ React)
  'http://192.168.1.x:5173',                 // dev (ทดสอบมือถือใน LAN ✅)
  'https://your-frontend.vercel.app',         // production
  'https://your-frontend.netlify.app'         // production (ถ้ามี)
];

app.use(cors({
  origin: function (origin, callback) {
    // อนุญาต request ที่ไม่มี origin (Postman, mobile app)
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
}));
```

> **ข้อควรจำ:** ถ้า `credentials: true` → `origin` จะเป็น `*` ไม่ได้ ต้องระบุโดเมนจริง

**3. ทดสอบมือถือใน Local Network**

ถ้าต้องการทดสอบจากมือถือในบ้าน (โดยไม่ต้อง deploy):

```bash
# 1. หา IP ของเครื่องที่รัน backend
# Windows: ipconfig
# Mac/Linux: ifconfig หรือ ip addr
# หา IPv4 Address เช่น 192.168.1.100

# 2. รัน backend โดยให้ bind กับ IP จริง หรือ 0.0.0.0
# แก้ไข server.js
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on http://0.0.0.0:${PORT}`);
});

# 3. แก้ไข CORS ใน cors.config.js
origin: [
  'http://192.168.1.100:5173',  // IP ของเครื่องที่รัน frontend
  'http://localhost:5173'
]

# 4. เปิดมือถือ → ต่อ WiFi เดียวกัน
#    เปิด browser → พิมพ์ http://192.168.1.100:5173
#    ✅ ล็อกอินน่าจะใช้ได้ (ถ้า sameSite=lax)
```

---

#### วิธี Debug — เช็คว่า Cookie มาตอน login หรือยัง

**บนมือถือ (Chrome/Safari):**

```text
วิธีเช็ค cookie บน Safari iOS:
──────────────────────────────
1. เปิด Settings app → Safari
2. เลื่อนลง → Advanced → Web Inspector → ON
3. เสียบสาย USB กับ Mac → เปิด Safari บน Mac
4. Develop → iPhone Simulator → เลือก Tab ของคุณ
5. เปิด Network Tab → ดู Response Headers → หา "Set-Cookie"

วิธีเช็ค cookie บน Chrome Android:
───────────────────────────────────
1. เปิด Chrome บนมือถือ
2. พิมพ์ chrome://inspect ใน Chrome PC
3. เชื่อมต่อมือถือ → เห็น Tab ที่เปิดอยู่
4. คลิก inspect → ดู Application → Cookies
```

**เช็ค Response Headers ตรง ๆ:**

```bash
# ใช้ curl (หรือ Termux บน Android)
curl -v -X POST https://backend.onrender.com/api/users/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@admin.com","password":"admin12345"}' 2>&1 | grep -i set-cookie

# ถ้าเห็น "Set-Cookie: accessToken=..." → backend ส่ง cookie มาจริง
# ถ้าไม่เห็น → backend ไม่ได้ตั้ง cookie หรือมี error
```

---

#### เช็คลิสต์ "มือถือล็อกอินไม่ติด"

```markdown
[ ] cookie มี secure: true (เวลาอยู่บน HTTPS)
[ ] cookie มี sameSite: 'none' (เวลาอยู่บน HTTPS)
[ ] cookie มี sameSite: 'lax' (เวลาทดสอบ local)
[ ] CORS origin มี URL ของ frontend ที่ใช้จากมือถือ
[ ] CORS มี credentials: true
[ ] Backend รันบน HTTPS (production)
[ ] Docker/backend รันด้วย host '0.0.0.0' (ถ้าทดสอบใน LAN)
[ ] มือถือต่อ WiFi เดียวกับเครื่อง dev (ถ้าทดสอบ local)
[ ] iOS 13+ → ตั้งค่า Safari → Prevent Cross-Site Tracking = OFF (สำหรับทดสอบ)
[ ] ถ้าผ่านทุกข้อแล้ว → Application → Cookies → ควรมี accessToken
```

---

## 5. วิธีสร้างข้อมูลทดสอบ (Seed Data)

### ปัญหา: ล็อกอินไม่ได้ เพราะยังไม่มี user ในระบบ!

**วิธีแก้:** รัน seed script เพื่อสร้าง user ทดสอบ 10 คน

```bash
node seed-users-mockdata.js
```

### ข้อมูลล็อกอินที่ใช้ทดสอบ

| ระดับ | Email | Password |
|-------|-------|----------|
| **Admin** 🛡️ | `admin@admin.com` | `admin12345` |
| **User ทั่วไป** 👤 | `john@example.com` | `password123` |
| **User ทั่วไป** 👤 | `harry@example.com` | `password123` |

> user ทั้ง 9 คน (ไม่รวม admin) ใช้ password เดียวกันคือ `password123`

### seed script ทำงานยังไง?

```
node seed-users-mockdata.js
     ↓
เชื่อมต่อ MongoDB
     ↓
วนลูป 10 user:
  เช็คว่า email นี้มีใน DB แล้วหรือยัง
       │
       ├── ถ้ามีแล้ว → "ข้าม ไม่สร้างซ้ำ"
       └── ถ้ายังไม่มี → สร้าง user ใหม่ (password ถูก hash อัตโนมัติ)
     ↓
ตัดการเชื่อมต่อ MongoDB
     ↓
เสร็จ ✅
```

### ถ้ารัน seed แล้ว error

| อาการ | สาเหตุ | วิธีแก้ |
|-------|--------|--------|
| `MongoDB connected` ไม่ขึ้น | .env ไม่มี MONGODB_URI | เช็คไฟล์ .env |
| `ECONNREFUSED` | MongoDB Atlas ไม่ได้ whitelist IP | เข้า Atlas → Network Access → Add IP |
| `mongoose.connect is not a function` | Node.js version ต่ำไป | ใช้ Node.js 18+ |
