---
title: '🎯 คำถามสัมภาษณ์ Full Stack 50 ข้อ'
description: 'ครอบคลุม Frontend, Backend, Database, Network และ Concept พื้นฐาน พร้อมคำตอบที่อธิบายได้จริง'
---

# 🎯 คำถามสัมภาษณ์ Full Stack Developer 50 ข้อ

> ครอบคลุม Frontend, Backend, Database, Network และ Concept พื้นฐาน พร้อมคำตอบที่อธิบายได้จริง  
> **คลิกที่คำถามเพื่อไปดูคำตอบได้เลย**

---

## 📑 สารบัญ

### [หมวด 1: พื้นฐาน Web และ Internet](#หมวด-1-พื้นฐาน-web-และ-internet)
- [Q1: HTTP คืออะไร และทำงานยังไง?](#q1-http-คืออะไร-และทำงานยังไง)
- [Q2: HTTP กับ HTTPS ต่างกันยังไง?](#q2-http-กับ-https-ต่างกันยังไง)
- [Q3: HTTP Method มีอะไรบ้าง?](#q3-http-method-มีอะไรบ้าง-แต่ละอันใช้เมื่อไร)
- [Q4: HTTP Status Code คืออะไร?](#q4-http-status-code-คืออะไร-อธิบาย-code-หลักๆ-ได้ไหม)
- [Q5: REST API คืออะไร?](#q5-rest-api-คืออะไร)
- [Q6: Cookie, Session, Token ต่างกันยังไง?](#q6-cookie-session-token-ต่างกันยังไง)
- [Q7: DNS คืออะไร?](#q7-dns-คืออะไร)
- [Q8: Frontend และ Backend ต่างกันยังไง?](#q8-frontend-และ-backend-ต่างกันยังไง)

### [หมวด 2: JavaScript และ Node.js](#หมวด-2-javascript-และ-nodejs)
- [Q9: Node.js คืออะไร?](#q9-nodejs-คืออะไร-ทำไมถึงนิยมใช้ทำ-backend)
- [Q10: Synchronous กับ Asynchronous?](#q10-synchronous-กับ-asynchronous-ต่างกันยังไง)
- [Q11: Promise คืออะไร? async/await?](#q11-promise-คืออะไร-asyncawait-ต่างกับ-promise-ยังไง)
- [Q12: Callback Hell คืออะไร?](#q12-callback-hell-คืออะไร-แก้ยังไง)
- [Q13: const, let, var ต่างกันยังไง?](#q13-const-let-var-ต่างกันยังไง)
- [Q14: Event Loop คืออะไร?](#q14-event-loop-ใน-nodejs-คืออะไร)
- [Q15: Closure คืออะไร?](#q15-closure-คืออะไร)

### [หมวด 3: Express.js และ Backend](#หมวด-3-expressjs-และ-backend)
- [Q16: Express.js คืออะไร?](#q16-expressjs-คืออะไร-ทำไมต้องใช้แทนจะเขียน-nodejs-ล้วนๆ)
- [Q17: Middleware คืออะไร?](#q17-middleware-ใน-express-คืออะไร)
- [Q18: RESTful API Design ที่ดี?](#q18-restful-api-design-ที่ดีควรมีลักษณะอย่างไร)
- [Q19: Authentication vs Authorization?](#q19-authentication-กับ-authorization-ต่างกันยังไง)
- [Q20: JWT คืออะไร?](#q20-jwt-คืออะไร-ประกอบด้วยอะไรบ้าง)
- [Q21: bcrypt คืออะไร?](#q21-bcrypt-คืออะไร-ทำไมไม่ใช้-md5-หรือ-sha256)
- [Q22: CORS คืออะไร?](#q22-cors-คืออะไร-และแก้ปัญหายังไง)
- [Q23: Rate Limiting คืออะไร?](#q23-rate-limiting-คืออะไร-ทำไมต้องมี)
- [Q24: Environment Variable คืออะไร?](#q24-environment-variable-คืออะไร-ทำไมต้องใช้)
- [Q25: Error Handling ใน Express?](#q25-error-handling-ใน-express-ทำงานยังไง)

### [หมวด 4: Database และ MongoDB](#หมวด-4-database-และ-mongodb)
- [Q26: SQL กับ NoSQL ต่างกันยังไง?](#q26-sql-กับ-nosql-ต่างกันยังไง)
- [Q27: MongoDB คืออะไร?](#q27-mongodb-คืออะไร-เก็บข้อมูลยังไง)
- [Q28: Mongoose คืออะไร?](#q28-mongoose-คืออะไร-ทำไมต้องใช้)
- [Q29: Index คืออะไร?](#q29-index-ใน-database-คืออะไร-ทำไมต้องมี)
- [Q30: CRUD คืออะไร?](#q30-crud-คืออะไร)
- [Q31: Transaction คืออะไร?](#q31-transaction-ใน-database-คืออะไร)
- [Q32: Populate ใน Mongoose?](#q32-การทำ-populate-ใน-mongoose-คืออะไร-เหมือน-sql-ตรงไหน)

### [หมวด 5: Frontend พื้นฐาน](#หมวด-5-frontend-พื้นฐาน)
- [Q33: HTML, CSS, JavaScript?](#q33-html-css-javascript-แต่ละอันทำอะไร)
- [Q34: DOM คืออะไร?](#q34-dom-คืออะไร)
- [Q35: React คืออะไร?](#q35-react-คืออะไร-ทำไมถึงนิยมใช้)
- [Q36: State ใน React?](#q36-state-ใน-react-คืออะไร)
- [Q37: Props ต่างจาก State ยังไง?](#q37-props-ใน-react-คืออะไร-ต่างจาก-state-ยังไง)
- [Q38: useEffect คืออะไร?](#q38-useeffect-ใน-react-ใช้ทำอะไร)
- [Q39: Fetch vs Axios?](#q39-fetch-api-คืออะไร-ต่างจาก-axios-ยังไง)
- [Q40: localStorage vs sessionStorage?](#q40-localstorage-กับ-sessionstorage-ต่างกันยังไง)

### [หมวด 6: Version Control และ Tools](#หมวด-6-version-control-และ-tools)
- [Q41: Git คืออะไร?](#q41-git-คืออะไร-ใช้ทำอะไร)
- [Q42: Git Flow พื้นฐาน?](#q42-git-flow-พื้นฐานทำงานยังไง)
- [Q43: npm คืออะไร?](#q43-npm-คืออะไร-packagejson-ใช้ทำอะไร)
- [Q44: การ Deploy คืออะไร?](#q44-การ-deploy-คืออะไร-และมีขั้นตอนอย่างไร)

### [หมวด 7: Concept สำคัญ](#หมวด-7-concept-สำคัญ)
- [Q45: MVC คืออะไร?](#q45-mvc-คืออะไร)
- [Q46: API คืออะไร?](#q46-api-คืออะไร)
- [Q47: Microservices vs Monolith?](#q47-microservices-กับ-monolith-ต่างกันยังไง)
- [Q48: Caching คืออะไร?](#q48-caching-คืออะไร-ทำไมต้องมี)
- [Q49: SQL Injection และ XSS?](#q49-sql-injection-และ-xss-คืออะไร-ป้องกันยังไง)
- [Q50: ถ้าเว็บโหลดช้า debug ยังไง?](#q50-ถ้าเว็บโหลดช้า-จะ-debug-และแก้ยังไง)

---

## หมวด 1: พื้นฐาน Web และ Internet

---

### Q1: HTTP คืออะไร และทำงานยังไง?

A: HTTP (HyperText Transfer Protocol) คือภาษากลางที่ Browser และ Server ใช้คุยกัน เวลาพิมพ์ URL บน browser มันจะส่ง HTTP Request ไปยัง server แล้ว server ส่ง HTTP Response กลับมา เหมือนการส่งจดหมาย — เราส่งคำถาม (request) server ส่งคำตอบ (response) กลับมา

---

### Q2: HTTP กับ HTTPS ต่างกันยังไง?

A: HTTPS คือ HTTP ที่มีการเข้ารหัสด้วย TLS/SSL ข้อมูลที่รับส่งจะถูกเข้ารหัสทั้งหมด คนกลางที่ดัก traffic ไม่สามารถอ่านข้อมูลได้ เหมือนส่งจดหมายในกล่องล็อคแทนจดหมายเปิดผนึก HTTP ทั่วไปใครดัก traffic ก็อ่านได้หมด

---

### Q3: HTTP Method มีอะไรบ้าง แต่ละอันใช้เมื่อไร?

A:
- **GET** — ขอดูข้อมูล ไม่แก้ไขอะไร เช่น ดูรายการสินค้า
- **POST** — สร้างข้อมูลใหม่ เช่น สมัครสมาชิก สั่งซื้อ
- **PUT** — แทนที่ข้อมูลทั้งชุด เช่น แก้ไขข้อมูลทั้งหมดของ user
- **PATCH** — แก้ไขบางส่วน เช่น เปลี่ยนแค่ชื่อ
- **DELETE** — ลบข้อมูล เช่น ลบสินค้าออกจากตะกร้า

---

### Q4: HTTP Status Code คืออะไร อธิบาย code หลักๆ ได้ไหม?

A: ตัวเลขที่ server ส่งกลับมาบอกว่าผลของ request เป็นยังไง แบ่งเป็นกลุ่ม:
- **2xx** — สำเร็จ: 200 OK, 201 Created, 204 No Content
- **3xx** — Redirect: 301 Moved Permanently, 302 Found
- **4xx** — Error จาก client: 400 Bad Request, 401 Unauthorized, 403 Forbidden, 404 Not Found, 429 Too Many Requests
- **5xx** — Error จาก server: 500 Internal Server Error, 503 Service Unavailable

---

### Q5: REST API คืออะไร?

A: REST (Representational State Transfer) คือแนวทางออกแบบ API โดยมีหลักการหลักคือ:
- ใช้ URL แทน "resource" เช่น `/users`, `/products/5`
- ใช้ HTTP Method แทน action (GET ดู, POST สร้าง, PUT แก้, DELETE ลบ)
- Stateless — ทุก request ต้องส่งข้อมูลที่จำเป็นมาครบ server ไม่จำสถานะ client

เช่น `GET /products` ดูสินค้าทั้งหมด, `DELETE /products/5` ลบสินค้า id 5

---

### Q6: Cookie, Session, Token ต่างกันยังไง?

A:
- **Cookie** — ที่เก็บข้อมูลเล็กๆ ใน browser ส่งไปกับ request อัตโนมัติ เก็บได้ทั้ง session id หรือ token
- **Session** — server เก็บข้อมูล user ไว้ใน memory/database ส่งแค่ session id ให้ client เก็บ stateful
- **Token (JWT)** — server สร้าง token ที่มีข้อมูลอยู่ในตัว ส่งให้ client เก็บ server ไม่ต้องจำอะไร stateless

---

### Q7: DNS คืออะไร?

A: DNS (Domain Name System) คือ "สมุดโทรศัพท์" ของ internet แปลงชื่อ domain เช่น `google.com` เป็น IP address เช่น `142.250.74.46` เพราะ computer คุยกันด้วย IP แต่คนจำชื่อได้ง่ายกว่า

---

### Q8: Frontend และ Backend ต่างกันยังไง?

A:
- **Frontend** — ส่วนที่ user เห็นและโต้ตอบได้โดยตรง รันใน browser เช่น หน้าเว็บ, ปุ่ม, form ใช้ HTML, CSS, JavaScript
- **Backend** — ส่วนที่ทำงานเบื้องหลัง user ไม่เห็น รันใน server จัดการ logic, database, authentication ใช้ Node.js, Python, Java เป็นต้น

---

## หมวด 2: JavaScript และ Node.js

---

### Q9: Node.js คืออะไร ทำไมถึงนิยมใช้ทำ Backend?

A: Node.js คือ runtime ที่ทำให้รัน JavaScript นอก browser ได้ บน server ได้ จุดเด่นคือ:
- **Non-blocking I/O** — รับ request ได้หลายอันพร้อมกันโดยไม่รอทีละอัน
- **Event-driven** — ทำงานแบบ event loop เหมาะกับ real-time app
- **npm** — มี package เป็นล้านให้ใช้งาน
- **JavaScript ทั้ง Frontend และ Backend** — ทีมพัฒนาใช้ภาษาเดียวกันได้

---

### Q10: Synchronous กับ Asynchronous ต่างกันยังไง?

A:
- **Synchronous** — ทำทีละขั้น รอขั้นหนึ่งเสร็จก่อนค่อยทำต่อ เหมือนยืนต่อคิว
- **Asynchronous** — ไม่รอ สั่งงานแล้วทำอย่างอื่นต่อได้ พอเสร็จค่อยมารับผล เหมือนสั่งอาหาร delivery แล้วไปทำอย่างอื่นรอ

ใน Node.js การ query database เป็น async เพราะถ้า sync server จะหยุดรอทุก query และรับ request อื่นไม่ได้

---

### Q11: Promise คืออะไร? async/await ต่างกับ Promise ยังไง?

A: Promise คือ object ที่แทน "ค่าที่จะได้ในอนาคต" มี 3 สถานะ: pending, fulfilled, rejected

async/await คือ syntax ที่ทำให้เขียน Promise ได้อ่านง่ายขึ้น เหมือนโค้ด synchronous แต่ทำงานแบบ async

```js
// Promise แบบเดิม
User.findById(id).then(user => { ... }).catch(err => { ... });

// async/await อ่านง่ายกว่า
const user = await User.findById(id);
```

---

### Q12: Callback Hell คืออะไร แก้ยังไง?

A: Callback Hell คือโค้ดที่มี callback ซ้อนกันหลายชั้นจนอ่านยากและแก้บักยาก

```js
// Callback Hell
getUser(id, function(user) {
  getOrders(user, function(orders) {
    getProducts(orders, function(products) {
      // ลึกไปเรื่อยๆ
    });
  });
});
```

แก้ได้ด้วย Promise chain หรือ async/await ที่โค้ดอ่านจากบนลงล่างได้ปกติ

---

### Q13: `const`, `let`, `var` ต่างกันยังไง?

A:
- **var** — เก่า มี function scope, hoisted, ประกาศซ้ำได้ — ไม่ควรใช้แล้ว
- **let** — มี block scope, reassign ได้ แต่ประกาศซ้ำไม่ได้
- **const** — มี block scope, reassign ไม่ได้ (แต่ถ้าเป็น object/array แก้ข้างในได้) ใช้เป็น default ถ้าไม่มีเหตุผลต้อง let

---

### Q14: Event Loop ใน Node.js คืออะไร?

A: Node.js รันบน single thread แต่รองรับ async operation ได้ด้วย Event Loop

ทำงานแบบนี้:
1. รับ request เข้า Call Stack
2. ถ้าเป็น async (เช่น query DB) ส่งออกไปรอใน Background
3. Call Stack ไปรับ request ใหม่ต่อได้เลย
4. เมื่อ async เสร็จ ผลจะเข้า Callback Queue
5. Event Loop เอาผลจาก Queue กลับเข้า Call Stack

ทำให้ Node.js รับ request หลายพันอันพร้อมกันได้แม้ single thread

---

### Q15: Closure คืออะไร?

A: ฟังก์ชันที่สามารถเข้าถึงตัวแปรจาก scope ภายนอกได้ แม้ scope นั้นจะ return ไปแล้ว

```js
function makeCounter() {
  let count = 0;
  return function() {
    count++;
    return count;
  };
}
const counter = makeCounter();
counter(); // 1
counter(); // 2 — count ยังอยู่เพราะ closure
```

---

## หมวด 3: Express.js และ Backend

---

### Q16: Express.js คืออะไร ทำไมต้องใช้แทนจะเขียน Node.js ล้วนๆ?

A: Express คือ web framework สำหรับ Node.js ช่วยลดโค้ดที่ต้องเขียนเองสำหรับงาน web ทั่วไป เช่น routing, parsing request body, middleware ถ้าเขียน Node.js ล้วนๆ ต้องเขียน HTTP server เองทุกอย่าง Express ทำให้โค้ดสั้นและอ่านง่ายกว่าอย่างมาก

---

### Q17: Middleware ใน Express คืออะไร?

A: ฟังก์ชันที่ "คั่นกลาง" ระหว่าง request กับ response มี signature `(req, res, next)` ทำงานตามลำดับที่ประกาศ ใช้สำหรับ logging, authentication, parsing body, error handling เมื่อเรียก `next()` จะส่งต่อไป middleware ถัดไป

---

### Q18: RESTful API Design ที่ดีควรมีลักษณะอย่างไร?

A:
- ใช้ noun แทน verb ใน URL: `/users` ไม่ใช่ `/getUsers`
- ใช้ HTTP method แทน action: `DELETE /users/5` ไม่ใช่ `/deleteUser?id=5`
- ใช้ plural noun: `/products` ไม่ใช่ `/product`
- Return status code ที่ถูกต้อง
- Response เป็น JSON format สม่ำเสมอ
- Versioning: `/api/v1/products`

---

### Q19: Authentication กับ Authorization ต่างกันยังไง?

A:
- **Authentication** — ยืนยันตัวตนว่าคุณเป็นใคร เหมือนแสดงบัตรประชาชน (login)
- **Authorization** — ตรวจว่าคุณมีสิทธิ์ทำอะไรได้บ้าง เหมือนเช็คว่าบัตรนี้เข้าห้องนี้ได้ไหม (role check)

ในโปรเจกต์: authUser = authentication, adminOnly = authorization

---

### Q20: JWT คืออะไร ประกอบด้วยอะไรบ้าง?

A: JWT (JSON Web Token) คือ token ที่เก็บข้อมูลในตัวเอง แบ่งเป็น 3 ส่วนคั่นด้วย `.`:

- **Header** — บอก algorithm ที่ใช้ sign เช่น HS256
- **Payload** — ข้อมูลที่เก็บ เช่น userId, role, expiresAt
- **Signature** — ลายเซ็น ป้องกันการปลอมแปลง

ทั้ง 3 ส่วน encode ด้วย Base64 (ไม่ใช่ encryption!) payload อ่านได้ถ้า decode แต่ปลอมแปลงไม่ได้เพราะ signature จะไม่ match

---

### Q21: bcrypt คืออะไร ทำไมไม่ใช้ MD5 หรือ SHA256?

A: bcrypt ออกแบบมาสำหรับ password โดยเฉพาะ จงใจทำให้ช้า (ปรับ cost factor ได้) MD5 และ SHA256 เร็วมาก แฮกเกอร์สามารถลองหลายล้านรหัสผ่านต่อวินาทีได้ bcrypt ยังมี salt อัตโนมัติทำให้ password เดียวกัน hash ต่างกันทุกครั้ง ป้องกัน rainbow table attack

---

### Q22: CORS คืออะไร และแก้ปัญหายังไง?

A: CORS (Cross-Origin Resource Sharing) คือ security feature ของ browser ที่ block request จาก origin อื่นโดย default เช่น เว็บที่ `localhost:3000` พยายาม fetch ข้อมูลจาก `localhost:5000` browser จะ block

แก้โดยให้ server ส่ง header `Access-Control-Allow-Origin` กลับมาบอก browser ว่าอนุญาต origin ไหน ใน Express ใช้ `cors()` middleware

---

### Q23: Rate Limiting คืออะไร ทำไมต้องมี?

A: จำกัดจำนวน request จาก IP เดียวกันในช่วงเวลาที่กำหนด ป้องกัน:
- **Brute Force** — ลอง password ซ้ำๆ
- **DDoS** — ส่ง request ท่วม server จนล่ม
- **Web Scraping** — ดูดข้อมูลโดยไม่ได้รับอนุญาต

---

### Q24: Environment Variable คืออะไร ทำไมต้องใช้?

A: ตัวแปรที่เก็บค่าลับหรือค่าที่เปลี่ยนไปตาม environment (development/production) เช่น database password, API key, JWT secret เก็บในไฟล์ `.env` และ add `.env` ใน `.gitignore` เพื่อไม่ให้ขึ้น GitHub ทำให้ค่าลับไม่รั่วสู่สาธารณะ

---

### Q25: Error Handling ใน Express ทำงานยังไง?

A: Express มี special middleware สำหรับ error ที่มี 4 parameter `(err, req, res, next)` เมื่อ controller เรียก `next(error)` Express จะข้าม middleware ปกติและกระโดดไป error handler โดยตรง วางไว้ล่างสุดหลัง routes ทั้งหมด

---

## หมวด 4: Database และ MongoDB

---

### Q26: SQL กับ NoSQL ต่างกันยังไง?

A:
- **SQL** (MySQL, PostgreSQL) — ข้อมูลเป็น table มี schema ชัดเจน relationship แข็งแรง ดีสำหรับข้อมูลที่มีความสัมพันธ์ซับซ้อน
- **NoSQL** (MongoDB, Redis) — ข้อมูลเป็น document/key-value ไม่ต้องกำหนด schema ล่วงหน้า flexible scale ออกได้ง่าย ดีสำหรับข้อมูลที่ไม่ตาย structure

ไม่มีอันไหนดีกว่า ขึ้นอยู่กับ use case

---

### Q27: MongoDB คืออะไร เก็บข้อมูลยังไง?

A: MongoDB คือ NoSQL database ที่เก็บข้อมูลเป็น document รูปแบบ BSON (คล้าย JSON) แทนที่จะเป็น rows/columns แบบ SQL document ต่างๆ รวมกันเป็น collection เหมือน table แต่ยืดหยุ่นกว่า — แต่ละ document ใน collection มี structure ต่างกันได้

---

### Q28: Mongoose คืออะไร ทำไมต้องใช้?

A: Mongoose คือ ODM (Object Document Mapper) ที่ทำให้ทำงานกับ MongoDB ง่ายขึ้น:
- กำหนด Schema ได้ — บังคับ structure ของข้อมูล
- Validation อัตโนมัติ
- Middleware/Hook เช่น pre-save
- Query API ที่อ่านง่ายกว่า MongoDB driver ล้วนๆ

---

### Q29: Index ใน Database คืออะไร ทำไมต้องมี?

A: Index คือโครงสร้างข้อมูลพิเศษที่ทำให้ค้นหาเร็วขึ้น เหมือนดัชนีหนังสือ แทนที่จะอ่านทุกหน้าเพื่อหาเรื่องที่ต้องการ ข้อเสียคือกิน disk space เพิ่มและ write ช้าลงเล็กน้อย เพราะต้องอัปเดต index ด้วยทุกครั้งที่เขียนข้อมูล

---

### Q30: CRUD คืออะไร?

A: 4 operations พื้นฐานของ database:
- **C**reate — สร้างข้อมูลใหม่
- **R**ead — อ่านข้อมูล
- **U**pdate — แก้ไขข้อมูล
- **D**elete — ลบข้อมูล

ตรงกับ HTTP method: POST, GET, PUT/PATCH, DELETE

---

### Q31: Transaction ใน Database คืออะไร?

A: การรวม operations หลายอันให้เป็นหน่วยเดียว ทำทั้งหมดหรือไม่ทำเลย (Atomicity) ป้องกัน data inconsistency เช่น โอนเงิน ต้องทั้งตัดเงินจากบัญชีต้นทางและเพิ่มในบัญชีปลายทาง ถ้าขั้นใดขั้นหนึ่งล้มเหลว ต้อง rollback ทั้งหมด

---

### Q32: การทำ Populate ใน Mongoose คืออะไร เหมือน SQL ตรงไหน?

A: Populate คือการดึงข้อมูลจาก collection อื่นมาแทน ObjectId ที่เก็บไว้ คล้ายกับ JOIN ใน SQL เช่น Cart เก็บแค่ `productId` พอ populate จะได้ข้อมูลสินค้าครบมาแทน ต่างจาก SQL JOIN ตรงที่ทำใน application layer ไม่ใช่ database level

---

## หมวด 5: Frontend พื้นฐาน

---

### Q33: HTML, CSS, JavaScript แต่ละอันทำอะไร?

A:
- **HTML** — โครงสร้างหรือ "กระดูก" ของหน้าเว็บ บอกว่ามีอะไรบ้าง
- **CSS** — รูปแบบหรือ "เสื้อผ้า" กำหนดสี, ขนาด, position
- **JavaScript** — พฤติกรรมหรือ "กล้ามเนื้อ" ทำให้หน้าเว็บ interactive ได้

---

### Q34: DOM คืออะไร?

A: DOM (Document Object Model) คือการแทน HTML document เป็น object tree ที่ JavaScript เข้าถึงและแก้ไขได้ เช่น `document.getElementById("btn")` คือการเข้าถึง element ใน DOM แล้วสามารถแก้ข้อความ เพิ่มสไตล์ หรือ bind event ได้

---

### Q35: React คืออะไร ทำไมถึงนิยมใช้?

A: React คือ JavaScript library สำหรับสร้าง UI โดย Facebook สร้าง จุดเด่น:
- **Component-based** — แบ่ง UI เป็น component เล็กๆ ที่ reuse ได้
- **Virtual DOM** — อัปเดตเฉพาะส่วนที่เปลี่ยน ไม่ render ใหม่ทั้งหน้า ทำให้เร็ว
- **Declarative** — บอกว่าอยากได้อะไร ไม่ต้องบอกว่าทำยังไง
- **Ecosystem ใหญ่** — มี library และ community มาก

---

### Q36: State ใน React คืออะไร?

A: State คือข้อมูลภายใน component ที่เมื่อเปลี่ยนแปลง component จะ re-render ใหม่อัตโนมัติ เช่น จำนวนสินค้าในตะกร้า เมื่อ user เพิ่มสินค้า state เปลี่ยน → UI อัปเดตแสดงตัวเลขใหม่ทันที ใช้ `useState` hook ใน React

---

### Q37: Props ใน React คืออะไร ต่างจาก State ยังไง?

A:
- **Props** — ข้อมูลที่ส่งจาก parent component ไป child component อ่านได้อย่างเดียว เปลี่ยนไม่ได้ใน child
- **State** — ข้อมูลภายใน component เปลี่ยนแปลงได้ เป็นของ component นั้นเอง

Props เหมือน parameter ของฟังก์ชัน State เหมือนตัวแปรภายในฟังก์ชัน

---

### Q38: useEffect ใน React ใช้ทำอะไร?

A: Hook สำหรับทำงานที่มี side effect เช่น fetch API, subscribe event, set timer ทำงานหลังจาก component render แล้ว

```js
useEffect(() => {
  fetch("/api/products").then(r => r.json()).then(setProducts);
}, []); // [] = รันแค่ครั้งเดียวตอน mount
```

---

### Q39: Fetch API คืออะไร ต่างจาก Axios ยังไง?

A:
- **Fetch** — built-in ใน browser ไม่ต้องติดตั้ง แต่ต้องแปลง response เป็น JSON เอง และ error handling ยุ่งยากกว่า
- **Axios** — library ที่ต้องติดตั้ง แต่ใช้งานง่ายกว่า auto parse JSON, interceptor, cancel request ได้ง่าย

---

### Q40: localStorage กับ sessionStorage ต่างกันยังไง?

A:
- **localStorage** — เก็บข้อมูลถาวรใน browser ไม่หายแม้ปิด tab หรือ browser
- **sessionStorage** — เก็บข้อมูลแค่ในช่วง tab นั้นเปิดอยู่ ปิด tab หาย

ทั้งคู่เก็บได้แค่ string และ JavaScript อ่านได้ทั้งหมด ไม่ปลอดภัยสำหรับเก็บ token สำคัญ

---

## หมวด 6: Version Control และ Tools

---

### Q41: Git คืออะไร ใช้ทำอะไร?

A: Git คือ Version Control System บันทึกประวัติการเปลี่ยนแปลงของโค้ดทุก version ทำให้:
- ย้อนกลับโค้ดเก่าได้
- ทำงานหลายคนพร้อมกันได้โดยไม่ชนกัน
- ทดลอง feature ใหม่ใน branch แยกได้

---

### Q42: Git Flow พื้นฐานทำงานยังไง?

A: workflow ทั่วไป:
1. `git clone` — copy repo มาในเครื่อง
2. `git checkout -b feature/login` — สร้าง branch ใหม่สำหรับ feature
3. แก้โค้ด แล้ว `git add` → `git commit`
4. `git push` — ส่งขึ้น GitHub
5. สร้าง Pull Request → ให้ทีม review → merge เข้า main

---

### Q43: npm คืออะไร package.json ใช้ทำอะไร?

A:
- **npm** (Node Package Manager) — เครื่องมือจัดการ package/library ของ JavaScript ใช้ติดตั้ง, อัปเดต, ลบ package
- **package.json** — ไฟล์ที่บันทึก metadata ของโปรเจกต์ รายการ dependencies ทั้งหมด และ scripts ที่ใช้งาน ทำให้คนอื่น clone โปรเจกต์แล้วรัน `npm install` ได้ครบ

---

### Q44: การ Deploy คืออะไร และมีขั้นตอนอย่างไร?

A: Deploy คือการนำโค้ดที่พัฒนาเสร็จขึ้นไปรันบน server จริงที่ user เข้าถึงได้ ขั้นตอนทั่วไป:
1. build โค้ดให้พร้อม production
2. ตั้งค่า environment variables
3. upload ขึ้น server หรือ cloud (Vercel, Heroku, AWS)
4. ตั้งค่า domain
5. ทดสอบให้แน่ใจก่อน launch

---

## หมวด 7: Concept สำคัญ

---

### Q45: MVC คืออะไร?

A: MVC (Model-View-Controller) คือ pattern การแบ่งโค้ดตามหน้าที่:
- **Model** — จัดการข้อมูลและ database logic
- **View** — ส่วนที่ user เห็น (frontend หรือ template)
- **Controller** — รับ request จาก user ประมวลผลโดยใช้ Model แล้วส่งผลให้ View

ทำให้โค้ดเป็นระเบียบ แก้ไขได้แต่ละส่วนโดยไม่กระทบกัน

---

### Q46: API คืออะไร?

A: API (Application Programming Interface) คือ "ช่องทาง" ที่ software สองตัวคุยกัน เช่น frontend เรียก backend API เพื่อขอข้อมูล หรือ app ใช้ Google Maps API เพื่อแสดงแผนที่ เหมือนเมนูอาหารที่บอกว่าสั่งอะไรได้บ้าง ไม่ต้องรู้ว่าครัวทำยังไง

---

### Q47: Microservices กับ Monolith ต่างกันยังไง?

A:
- **Monolith** — ทุก feature อยู่ใน codebase เดียว deploy พร้อมกันทั้งหมด เหมาะกับโปรเจกต์เล็กหรือทีมเล็ก เริ่มง่ายแต่ scale ยาก
- **Microservices** — แต่ละ feature เป็น service แยก deploy อิสระได้ scale ได้ส่วนที่ต้องการ แต่ซับซ้อนกว่า ต้องจัดการ service-to-service communication

---

### Q48: Caching คืออะไร ทำไมต้องมี?

A: Caching คือการเก็บผลลัพธ์ที่คำนวณแล้วไว้ ครั้งถัดไปที่ขอเหมือนกันดึงจาก cache แทนที่จะ query database ใหม่ ทำให้ response เร็วขึ้นมากและลด load บน database เช่น Redis เก็บผลลัพธ์ query ที่ถูกเรียกบ่อย หน้า product list ที่ไม่เปลี่ยนบ่อย

---

### Q49: SQL Injection และ XSS คืออะไร ป้องกันยังไง?

A:
- **SQL Injection** — แฮกเกอร์แทรก SQL command ผ่าน input เพื่อ query database โดยตรง ป้องกันด้วย parameterized query หรือ ORM (Mongoose ป้องกันได้โดยธรรมชาติ)
- **XSS (Cross-Site Scripting)** — แทรก script เข้าหน้าเว็บ เพื่อขโมยข้อมูลหรือ hijack session ป้องกันด้วย sanitize input, CSP header, httpOnly Cookie

---

### Q50: ถ้าเว็บโหลดช้า จะ debug และแก้ยังไง?

A: ตรวจตามขั้นตอน:
1. **Network** — เปิด DevTools ดู request ไหนใช้เวลานาน
2. **Backend** — query database ช้าไหม? ขาด index? N+1 query problem?
3. **Frontend** — bundle size ใหญ่เกินไปไหม? รูปไม่ได้ optimize?
4. **Caching** — มีหรือเปล่า? ควรเพิ่มตรงไหน?
5. **CDN** — static assets เสิร์ฟจาก CDN ไหม?

แนวทางแก้: เพิ่ม database index, lazy load รูปภาพ, code splitting, เพิ่ม cache, compress response

---

*คำถามเหล่านี้ครอบคลุม concept หลักของ Full Stack — ฝึกอธิบายให้คล่องจะผ่านสัมภาษณ์ได้สบาย*
