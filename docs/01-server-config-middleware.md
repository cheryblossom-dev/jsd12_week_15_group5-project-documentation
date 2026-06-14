# คู่มือ Backend Group 5 — ไฟล์ 1: Server, Config, Middleware

> อธิบายทุกบรรทัด + เหตุผลที่เขียนแบบนั้น

---

## 🔧 สรุป Middleware ทั้งหมดของโปรเจกต์

| ลำดับ | Middleware | หน้าที่ | ใช้ที่ |
|-------|-----------|--------|-------|
| 1 | `app.set('trust proxy', 1)` | เชื่อ proxy layer แรก (rate limit จะได้ใช้ IP จริง) | `server.js` |
| 2 | `helmet()` | ตั้งค่า security headers (ป้องกัน XSS, clickjacking) | `server.js` |
| 3 | `cors(corsOptions)` | อนุญาตให้ frontend ต่าง origin เรียก API ได้ | `server.js` |
| 4 | `express.json()` | แปลง JSON body ของ request ให้เป็น JS object | `server.js` |
| 5 | `cookieParser()` | อ่าน cookies จาก request | `server.js` |
| 6 | `limiter` | จำกัด request ไม่เกิน 500 ครั้ง/15 นาที | `server.js` |
| 7 | `authUser` | ตรวจสอบ JWT token ว่าล็อกอินอยู่หรือไม่ | route-level |
| 8 | `adminOnly` | เช็ค role ว่าเป็น admin ไหม | route-level |
| 9 | `GET /` | health check route — ยืนยัน server ทำงาน | `server.js` |
| 10 | `errorHandler` | จับ error ที่ throw มาแล้วส่ง response กลับ | `server.js` (ตัวสุดท้าย) |

---

## `src/server.js` — จุดเริ่มต้นของทุกอย่าง

```js
import "dotenv/config";
```
- `dotenv` คือ library ที่อ่านไฟล์ `.env` แล้วเอาค่าพวก `MONGODB_URI`, `JWT_SECRET` ใส่เข้าไปใน `process.env`
- ต้อง import **บรรทัดแรกสุดก่อนทุกอัน** เพราะไฟล์อื่นที่ import ตามมาอาจใช้ `process.env` ตั้งแต่ตอน load
- ถ้า import ทีหลัง → ค่าจาก `.env` จะยังไม่มี → ตัวแปรเป็น `undefined`

```js
import express from "express";
```
- `express` คือ framework หลักที่ทำให้สร้าง web server ได้ง่าย
- ถ้าไม่มี express ต้องเขียน Node.js HTTP server เองทุกอย่าง ซึ่งซับซ้อนมาก

```js
import cors from "cors";
```
- `cors` = Cross-Origin Resource Sharing
- Browser มีกฎว่า JS ใน domain A จะเรียก API ของ domain B ไม่ได้ by default
- เช่น frontend `localhost:5173` จะเรียก backend `localhost:3000` ไม่ได้ ถ้าไม่เปิด CORS
- library นี้ทำให้บอก browser ได้ว่า "domain ไหนบ้างที่อนุญาต"

```js
import helmet from "helmet";
```
- `helmet` ป้องกันช่องโหว่ที่มาทาง HTTP header อัตโนมัติ
- เช่น ป้องกัน XSS, Clickjacking, MIME sniffing ฯลฯ
- เขียนบรรทัดเดียว ได้ความปลอดภัยหลายอย่างพร้อมกัน

```js
import cookieParser from "cookie-parser";
```
- ทำให้อ่านค่า cookie จาก request ได้ผ่าน `req.cookies`
- จำเป็นเพราะ JWT token เก็บไว้ใน cookie ชื่อ `accessToken`
- ถ้าไม่ติดตั้ง → `req.cookies` จะเป็น `undefined` ตลอด

```js
import { errorHandler } from "./middleware/error.middleware.js";
import { connectDB } from "./config/mongoDB.js";
import { router as apiRoutes } from "./routes/index.js";
import { limiter } from "./middleware/rateLimiter.js";
import { corsOptions } from "./config/cors.config.js";
```
- import ไฟล์ที่เขียนเอง
- ใช้ `{ }` เพราะเป็น named export
- `router as apiRoutes` = เปลี่ยนชื่อตอน import เพื่อให้อ่านง่ายขึ้น

```js
const app = express();
```
- สร้าง instance ของ express app
- `app` คือตัวแทนของ server ทั้งหมด — ทุกอย่างผูกกับ `app`

```js
app.set('trust proxy', 1);
```
- บอก Express ว่า "เชื่อ proxy ชั้นแรก"
- จำเป็นเพราะ deploy บน cloud (Render, Railway ฯลฯ) มี reverse proxy อยู่หน้า server
- ถ้าไม่ตั้ง → rate limiter จะเห็น IP ของ proxy แทน IP จริงของ user → ทุกคนโดน limit พร้อมกัน

```js
app.use(helmet());
```
- `app.use()` = ติดตั้ง middleware ให้ทำงานกับทุก request
- `helmet()` เรียกเป็นฟังก์ชัน เพราะมัน return middleware function กลับมา

```js
app.use(cors(corsOptions));
```
- ติดตั้ง CORS พร้อมส่ง config เข้าไป
- `corsOptions` มาจาก `cors.config.js` — กำหนดว่า domain ไหนบ้างที่อนุญาต

```js
app.use(express.json());
```
- ทำให้ Express อ่าน request body ที่เป็น JSON ได้
- เช่น frontend POST ข้อมูล `{ "email": "...", "password": "..." }` → Express แปลงเป็น `req.body` ให้เลย
- ถ้าไม่มีบรรทัดนี้ → `req.body` จะเป็น `undefined` ตลอด

```js
app.use(cookieParser());
```
- เปิดใช้งาน cookie parser
- หลังจากนี้ทุก request จะมี `req.cookies` ให้ใช้ได้

```js
app.use(limiter);
```
- ติดตั้ง rate limiter — จำกัด 500 request / IP / 15 นาที
- วางก่อน routes เพื่อกรองทุก request ก่อนถึง logic จริง

```js
app.use("/api", apiRoutes);
```
- URL ที่ขึ้นต้นด้วย `/api` ทั้งหมด → ส่งไปจัดการที่ `apiRoutes`
- เช่น `/api/users/login` → ไปที่ user routes
- เหตุผลที่ใช้ `/api` prefix: แยกให้ชัดเจนว่าเป็น API endpoint ไม่ใช่ static page

```js
app.get("/", (req, res) => {
  res.send(`<!doctype html>...`);
});
```
- เมื่อเข้า URL root `/` → แสดงหน้า HTML ง่าย ๆ
- ใช้เป็น health check ยืนยันว่า server ยัง live อยู่

```js
app.use(errorHandler);
```
- ติดตั้ง error handler middleware
- **ต้องวางหลัง routes ทุกอัน** เพราะ Express รู้ว่านี่คือ error handler จากที่มี 4 parameter `(err, req, res, next)`
- ถ้าวางก่อน routes → จะไม่ได้รับ error ที่เกิดใน routes เลย

```js
await connectDB();
```
- เชื่อมต่อ MongoDB **ก่อน** start server รับ request
- ใช้ `await` เพราะการเชื่อมต่อใช้เวลา → ต้องรอจนเสร็จก่อน
- ถ้าเชื่อมไม่ได้ → `connectDB()` จะ `process.exit(1)` หยุดทุกอย่าง

```js
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT} 🌏`);
});
```
- `process.env.PORT` = port ที่ cloud provider กำหนดมาให้ (Render กำหนด port เอง)
- `|| 3000` = fallback ถ้าไม่มี env variable → ใช้ 3000 แทน (ตอน dev local)
- `app.listen()` เปิด server รับ connection จริง ๆ
- callback ข้างในรัน 1 ครั้งหลัง server พร้อม

---

## `src/config/cors.config.js`

```js
export const corsOptions = {
```
- `export const` = ประกาศตัวแปรและ export ออกไปให้ไฟล์อื่น import ได้

```js
    origin: [
        "http://localhost:5173",
        "http://localhost:5174",
        "http://localhost:5175",
        "https://group5-ecommerce-frontend-sprint2.vercel.app",
        "https://group5-ecommerce-sprint2.vercel.app",
    ],
```
- `origin` = array ของ domain ที่อนุญาตให้เรียก API ได้
- localhost 5173-5175 เผื่อสมาชิกในทีม run frontend คนละ port
- URL บน Vercel = domain จริงตอน production
- ถ้า domain ไม่อยู่ในนี้ → browser จะ block request ทันที (Postman ไม่โดน เพราะไม่ใช่ browser)

```js
    credentials: true,
```
- อนุญาตให้ส่ง cookie ข้าม domain ได้
- **ต้องมี** เพราะ JWT เก็บใน cookie → ต้องส่ง cookie มาด้วยทุก request
- ถ้าไม่มีบรรทัดนี้ → browser จะไม่ส่ง cookie ไปกับ request → login แล้วก็ยัง 401

---

## `src/config/mongoDB.js`

```js
import mongoose from "mongoose";
```
- `mongoose` = library ที่คุยกับ MongoDB ได้ง่ายขึ้น
- ทำให้เราใช้ Schema และ Model แทนการ query raw MongoDB

```js
export const connectDB = async () => {
```
- `async` เพราะการเชื่อมต่อ DB เป็น I/O operation ใช้เวลา → ต้องใช้ `await`

```js
  try {
    const uri = process.env.MONGODB_URI;
```
- ดึง connection string จาก environment variable
- ไม่ hardcode URI ในโค้ด เพราะถ้า push ขึ้น GitHub จะเห็น username/password DB ทุกคน

```js
    if (!uri) {
      throw new Error("MONGODB_URI is undifined!");
    }
```
- ตรวจสอบก่อนว่ามีค่าไหม
- ถ้าไม่มี → throw Error ทันที ได้ error message ที่ชัดเจน
- ดีกว่ารอให้ mongoose ผิดพลาดเองทีหลัง (error จะน่าสับสนกว่ามาก)
- หมายเหตุ: "undifined" ในโค้ดสะกดผิด ควรเป็น "undefined"

```js
    const connectionOPtions = {
      dbName: "group5_ecommerce",
      socketTimeoutMS: 45000,
    };
```
- `dbName` = ชื่อ database ใน MongoDB Atlas
- `socketTimeoutMS: 45000` = ถ้าไม่ได้รับข้อมูลจาก DB นาน 45 วินาที → ตัด connection
- ป้องกัน network ค้างแล้ว server แขวนรอตลอด

```js
    await mongoose.connect(uri, connectionOPtions);
    console.log(`MongoDB Connected 🟢`);
```
- เชื่อมต่อจริง รอจนสำเร็จ
- log สีเขียวให้เห็นชัดว่าเชื่อมสำเร็จตอน start server

```js
  } catch (error) {
    console.error(`MongoDB Connection Failed 🔴`, error.message);
    process.exit(1);
  }
```
- ถ้าเชื่อมไม่ได้ → log error แล้วหยุด process ทันที
- `process.exit(1)` = หยุดโปรแกรม, เลข `1` หมายถึง "หยุดเพราะ error" (0 = หยุดปกติ)
- เหตุผล: ถ้า DB ใช้ไม่ได้ server ทำงานไม่ได้อยู่ดี → หยุดดีกว่าปล่อยให้ error ตลอด

---

## `src/middleware/authUser.js`

```js
import jwt from "jsonwebtoken";
```
- `jsonwebtoken` = library สำหรับสร้างและตรวจสอบ JWT token
- JWT (JSON Web Token) = ข้อมูลที่เข้ารหัสไว้ว่า "ใครล็อกอินอยู่ และ role คืออะไร"

```js
export const authUser = async (req, res, next) => {
```
- `authUser` คือ middleware function
- middleware รับ 3 parameter: `req` (request), `res` (response), `next` (ฟังก์ชันที่บอกว่าไปต่อได้)
- `async` เพราะใช้ async operation ข้างใน (jwt.verify อาจทำงานแบบ async)

```js
  try {
    const token = req.cookies.accessToken;
```
- ดึง token จาก cookie ชื่อ `accessToken`
- ทำได้เพราะติดตั้ง `cookieParser()` ไว้ใน server.js แล้ว
- เหตุผลที่เก็บใน cookie แทน localStorage: cookie ตั้งค่า `httpOnly` ได้ → JS ฝั่ง client อ่านไม่ได้ → ป้องกัน XSS ขโมย token

```js
    if (!token) {
      return res
        .status(401)
        .json({ success: false, message: "No token found, access denied!" });
    }
```
- ถ้าไม่มี token → ตอบ 401 (Unauthorized) ทันที
- `return` เพื่อหยุด function ไม่ให้รันต่อ
- ไม่เรียก `next()` → request จะไม่ผ่านไปถึง controller

```js
    const decodedToken = jwt.verify(token, process.env.JWT_SECRET);
```
- `jwt.verify()` ทำ 2 อย่างพร้อมกัน:
  1. ตรวจว่า token ถูกเซ็นด้วย `JWT_SECRET` ที่ถูกต้องไหม (ไม่ได้ปลอมมา)
  2. ตรวจว่า token หมดอายุหรือยัง
- ถ้าผิด → จะ throw error → ไปโดน `catch` ข้างล่าง
- ถ้าถูก → คืนข้อมูลที่ encode ไว้ใน token เช่น `{ userId, role, iat, exp }`

```js
    req.user = { userId: decodedToken.userId, role: decodedToken.role };
```
- เก็บข้อมูล user ไว้ใน `req.user` เพื่อให้ controller ที่อยู่ถัดไปใช้ได้
- เลือกเฉพาะ `userId` และ `role` ที่จำเป็น ไม่เอา `iat` (issued at) หรือ `exp` (expiry) ไปด้วย

```js
    next();
```
- "ผ่านด่านนี้แล้ว ไปต่อได้" → ไปถึง middleware ถัดไปหรือ controller

```js
  } catch (error) {
    return res
      .status(401)
      .json({ success: false, message: "Session expire or invalid token!" });
  }
};
```
- ถ้า verify ล้มเหลว → ตอบ 401
- ไม่ส่ง error จริงกลับให้ client รู้ (security best practice — ไม่เปิดเผยรายละเอียด)

```js
export const adminOnly = (req, res, next) => {
  if (req.user?.role !== "admin") {
    return res.status(403).json({ success: false, message: "Admin access required!" });
  }
  next();
};
```
- middleware นี้ต้องใช้คู่กับ `authUser` เสมอ (ต้องมาหลัง) เพราะใช้ `req.user` ที่ `authUser` set ไว้
- `req.user?.role` — `?.` คือ optional chaining กันกรณี `req.user` เป็น undefined (จะได้ไม่ crash)
- 401 vs 403: 401 = ไม่ได้ล็อกอิน, 403 = ล็อกอินแล้วแต่ไม่มีสิทธิ์ (คนละความหมาย)
- ถ้าเป็น admin → `next()` ผ่านได้

---

## `src/middleware/rateLimiter.js`

```js
import rateLimit from "express-rate-limit";
```
- library สำหรับจำกัดจำนวน request ต่อ IP

```js
export const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
```
- `windowMs` = ช่วงเวลาที่นับ request
- `15 * 60 * 1000` = 15 นาที × 60 วินาที × 1000 ms = 900,000 ms
- เขียนแบบคำนวณแทนตัวเลขตรง ๆ เพื่อให้อ่านเข้าใจได้ว่าคือ 15 นาที

```js
    max: 500,
```
- แต่ละ IP เรียกได้สูงสุด 500 ครั้งใน 15 นาที
- หมายเหตุ: comment ในโค้ดบอก 100 แต่ค่าจริงเป็น 500 — ไม่สอดคล้องกัน
- ถ้าเกิน → ตอบ 429 Too Many Requests อัตโนมัติ

```js
    standardHeaders: true,
    legacyHeaders: false,
```
- `standardHeaders: true` = ส่ง header `RateLimit-*` แบบ standard ใหม่ (RFC 6585)
- `legacyHeaders: false` = ไม่ส่ง header `X-RateLimit-*` แบบเก่า
- ทำให้ frontend รู้ว่าเหลือ request อีกกี่ครั้งใน window นี้

---

## `src/middleware/error.middleware.js`

```js
export const errorHandler = (err, req, res, next) => {
```
- Express รู้ว่านี่คือ error handler เพราะมี **4 parameter** (middleware ปกติมี 3)
- parameter แรก `err` = error object ที่ถูกส่งมาด้วย `next(error)` จาก controller

```js
  console.error("🔴 Error caught:", err.message);
```
- log error ใน server console เพื่อ debug
- ไม่ส่ง stack trace ออกไปให้ client (security — ไม่เปิดเผยโครงสร้างโค้ด)

```js
  let statusCode = err.status || 500;
  let message = err.message || "Internal Server Error!";
```
- ตั้งค่า default ไว้ก่อน: ถ้า error ไม่ได้กำหนด status → ใช้ 500
- แล้วค่อย override ด้านล่างตาม error type

```js
  if (err.name === "CastError") {
    ((statusCode = 400),
      (message = `The provided ID format '${err.value}' is invalid!`));
  }
```
- `CastError` เกิดเมื่อส่ง ID format ผิดมา เช่น `/api/products/abc` แทนที่จะเป็น MongoDB ObjectId
- Mongoose พยายามแปลง "abc" เป็น ObjectId แล้วล้มเหลว → CastError
- ตอบ 400 (Bad Request) พร้อมบอกว่า value ไหนผิด

```js
  if (err.name === "ValidationError") {
    message = Object.values(err.errors)
      .map((val) => val.message)
      .join(", ");
  }
```
- `ValidationError` เกิดเมื่อข้อมูลไม่ผ่าน Schema validation เช่น ลืมส่ง required field
- `err.errors` = object ที่มี error ของทุก field ที่ผิด
- `Object.values()` = เอาเฉพาะค่า (ไม่เอา key)
- `.map((val) => val.message)` = เอาเฉพาะ error message ของแต่ละ field
- `.join(", ")` = รวมทุก error เป็น string เดียวคั่นด้วยจุลภาค เช่น "username is required, email is required"

```js
  if (err.code === 11000) {
    statusCode = 400;
    const duplicatedField = Object.keys(err.keyValue)[0];
    message = `Key ${duplicatedField} already exists`;
  }
```
- error code 11000 = MongoDB duplicate key error
- เกิดเมื่อ insert ข้อมูลที่มี unique field ซ้ำ เช่น email ซ้ำ
- `err.keyValue` = เช่น `{ email: "john@example.com" }` → ดึง key แรกออกมา (`email`)

```js
  res.status(statusCode).json({
    success: false,
    error: {
      status: statusCode,
      message: message,
      path: req.originalUrl,
      method: req.method,
      timestamp: new Date().toISOString(),
    },
  });
```
- ตอบ error กลับในรูปแบบ JSON ที่สม่ำเสมอทุก endpoint (consistent error format)
- `req.originalUrl` = URL ที่เรียกมา เช่น `/api/products/abc`
- `req.method` = HTTP method เช่น GET, POST
- `timestamp` = เวลาที่เกิด error ในรูปแบบ ISO เช่น `2025-01-01T00:00:00.000Z`
- ใช้ debug ได้ว่า error ไหน เมื่อไหร่ จาก URL ไหน

### 🧩 สรุปสำหรับมือใหม่ — อุปมาอุปไมย

| Concept | อธิบายง่ายๆ |
|---------|------------|
| **Middleware** | เหมือนด่านตรวจก่อนเข้าร้าน — ตรวจบัตร (auth), เช็คกระเป๋า (rate limit), เปลี่ยนรองเท้า (parse body) |
| **CORS** | กฎของร้านว่า "ให้เฉพาะคน名单เข้าร้านได้" — domain ไหนเรียก API ได้บ้าง |
| **JWT Token** | บัตรผ่านที่ออกให้ตอนล็อกอิน — ต้องพกมาแสดงทุกครั้งที่ขอเข้าเขตหวงห้าม |
| **dotenv (.env)** | สมุดจดความลับ - เก็บรหัสต่างๆ ไม่ให้คนอื่นเห็นตอน push ขึ้น GitHub |
| **Error Handler** | พนักงานแผนกรับเรื่องร้องเรียน — คอยรับ error จากทุกที่แล้วตอบกลับเป็นรูปแบบเดียวกัน |

### ⚠️ Error Scenarios ที่พบบ่อย

| ปัญหา | สาเหตุ | ข้อความ error |
|-------|--------|--------------|
| ลืมใส่ `.env` | ไม่มีไฟล์ `.env` หรือลืมกรอก `MONGODB_URI` | `MONGODB_URI is undifined!` |
| MongoDB connection fail | URL ผิด, network ตาย, หรือ password atlas ผิด | `MongoDB Connection Failed 🔴` |
| Token หมดอายุ | ล็อกอินนานเกิน 1 ชม. ต้องล็อกอินใหม่ | `Session expire or invalid token!` |
| Rate limit โดน | ส่ง request ถี่เกิน 500 ครั้ง / 15 นาที | `429 Too Many Requests` |
| ID format ผิด | ส่ง ID ที่ไม่ใช่ ObjectId เช่น "abc" | `The provided ID format 'abc' is invalid!` |

### 🧪 ทดสอบด้วยตัวเอง

```bash
# ทดสอบว่า server เริ่มทำงาน
curl http://localhost:3000/

# ทดสอบ rate limit (ส่ง 501 ครั้งติด — ครั้งที่ 501 จะโดน 429)
for i in $(seq 1 501); do curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/api/products; done
```

---
