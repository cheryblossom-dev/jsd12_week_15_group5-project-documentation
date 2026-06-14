---
title: '💬 คำถาม-คำตอบ (เข้าใจง่าย)'
description: 'คำถามที่อาจโดนถามตอนนำเสนอหรือสอบ พร้อมคำตอบที่อธิบายได้จริง — มีสารบัญเพื่อคลิกไปคำถามที่สนใจ'
---

# 💬 คำถาม-คำตอบ Backend Group 5 E-Commerce

> จำลองคำถามที่อาจโดนถามตอนนำเสนอหรือสอบ พร้อมคำตอบที่อธิบายได้จริง  
> **คลิกที่คำถามเพื่อไปดูคำตอบได้เลย**

---

## 📑 สารบัญคำถาม

### หมวด 1: ภาพรวมระบบ
- [โปรเจกต์นี้ทำอะไร อธิบายให้ฟังหน่อย](#q-โปรเจกต์นี้ทำอะไร-อธิบายให้ฟังหน่อย)
- [ใช้ Technology อะไรบ้าง และเลือกเพราะอะไร](#q-ใช้-technology-อะไรบ้าง-และเลือกเพราะอะไร)
- [ไฟล์ server.js ทำอะไร](#q-ไฟล์-serverjs-ทำอะไร)
- [Middleware คืออะไร ในโปรเจกต์นี้ใช้อะไรบ้าง](#q-middleware-คืออะไร-ในโปรเจกต์นี้ใช้อะไรบ้าง)

### หมวด 2: Authentication และความปลอดภัย
- [ระบบ Login ทำงานยังไง](#q-ระบบ-login-ทำงานยังไง)
- [JWT คืออะไร ทำไมไม่ใช้ Session](#q-jwt-คืออะไร-ทำไมไม่ใช้-session)
- [ทำไมถึงเก็บ Token ใน Cookie แทน localStorage](#q-ทำไมถึงเก็บ-token-ใน-cookie-แทน-localstorage)
- [bcrypt คืออะไร ทำไมต้องใช้](#q-bcrypt-คืออะไร-ทำไมต้องใช้)
- [authUser และ adminOnly ต่างกันยังไง](#q-authuser-และ-adminonly-ต่างกันยังไง)
- [Token หมดอายุยังไง และจัดการยังไง](#q-token-หมดอายุยังไง-และจัดการยังไง)
- [Rate Limiter ทำงานยังไง ทำไมตั้ง 500 ครั้ง](#q-rate-limiter-ทำงานยังไง-ทำไมตั้ง-500-ครั้ง)

### หมวด 3: สินค้าและหมวดหมู่
- [Soft Delete คืออะไร ทำไมไม่ลบจริง](#q-soft-delete-คืออะไร-ทำไมไม่ลบจริง)
- [Pagination คืออะไร ทำไมต้องมี](#q-pagination-คืออะไร-ทำไมต้องมี)
- [ทำไม categoryId ถึงเก็บใน Product](#q-ทำไม-categoryid-ถึงเก็บใน-product)
- [Category ไม่มี auth guard ปัญหาคืออะไร](#q-category-ไม่มี-auth-guard-ปัญหาคืออะไร)

### หมวด 4: ตะกร้าสินค้า
- [ตะกร้าเก็บข้อมูลอะไรบ้าง](#q-ตะกร้าเก็บข้อมูลอะไรบ้าง)
- [addToCart กับ updateCartQuantity ต่างกันยังไง](#q-addtocart-กับ-updatecartquantity-ต่างกันยังไง)
- [ระบบ Global Stock Reservation ทำงานยังไง](#q-ระบบ-global-stock-reservation-ทำงานยังไง)
- [ทำไมตะกร้าต้องมี TTL](#q-ทำไมตะกร้าต้องมี-ttl)
- [getCart ทำ cleanup อะไร](#q-getcart-ทำ-cleanup-อะไร)

### หมวด 5: คำสั่งซื้อ
- [ทำไม checkout ต้องเช็ค stock อีกรอบ](#q-ทำไม-checkout-ต้องเช็ค-stock-อีกรอบ)
- [ทำไมออเดอร์ถึง copy ที่อยู่ไว้ในตัวเอง](#q-ทำไมออเดอร์ถึง-copy-ที่อยู่ไว้ในตัวเอง)
- [MongoDB Transaction ใช้ทำอะไร](#q-mongodb-transaction-ใช้ทำอะไร)
- [State Machine ของ Order คืออะไร](#q-state-machine-ของ-order-คืออะไร)
- [ทำไม stock ถึงตัดตอน Paid ไม่ใช่ตอน checkout](#q-ทำไม-stock-ถึงตัดตอน-paid-ไม่ใช่ตอน-checkout)
- [updateOrder ไม่มี adminOnly ปัญหาคืออะไร](#q-updateorder-ไม่มี-adminonly-ปัญหาคืออะไร)
- [getOrder ไม่เช็ค ownership ปัญหาคืออะไร](#q-getorder-ไม่เช็ค-ownership-ปัญหาคืออะไร)

### หมวด 6: Database และ Mongoose
- [ObjectId คืออะไร](#q-objectid-คืออะไร)
- [populate คืออะไร](#q-populate-คืออะไร)
- [timestamps: true ทำอะไร](#q-timestamps-true-ทำอะไร)
- [enum ใน Schema คืออะไร](#q-enum-ใน-schema-คืออะไร)
- [pre save hook ทำงานยังไง](#q-pre-save-hook-ทำงานยังไง)
- [Aggregate Pipeline คืออะไร](#q-aggregate-pipeline-คืออะไร)

### หมวด 7: Architecture และ Design
- [ทำไมแบ่งโค้ดเป็น routes / controller / model](#q-ทำไมแบ่งโค้ดเป็น-routes--controller--model)
- [Promise.all ใช้ทำอะไร ทำไมไม่รอทีละอัน](#q-promiseall-ใช้ทำอะไร-ทำไมไม่รอทีละอัน)
- [next(error) ใน controller คืออะไร](#q-nexterror-ใน-controller-คืออะไร)
- [ทำไม routes ต้องเรียง /me ก่อน /:id](#q-ทำไม-routes-ต้องเรียง-me-ก่อน-id)
- [select: false บน password field ทำอะไร](#q-select-false-บน-password-field-ทำอะไร)

### หมวด 8: คำถามเชิง Concept
- [ถ้า MongoDB ล่มตอน transaction จะเกิดอะไรขึ้น](#q-ถ้า-mongodb-ล่มตอน-transaction-กำลังรันอยู่-จะเกิดอะไรขึ้น)
- [ถ้า user 2 คน checkout พร้อมกันจะเกิดอะไรขึ้น](#q-ถ้า-user-2-คน-checkout-สินค้าเดิมพร้อมกันพอดี-จะเกิดอะไรขึ้น)
- [seed-users-mockdata.js ใช้ทำอะไร](#q-seed-users-mockdatajs-ใช้ทำอะไร-รันตอนไหน)
- [CORS คืออะไร ทำไม backend ต้องกำหนด](#q-cors-คืออะไร-ทำไม-backend-ต้องกำหนด)
- [ถ้าอยากเพิ่มฟีเจอร์ "คูปองส่วนลด" จะแก้ที่ไหนบ้าง](#q-ถ้าอยากเพิ่มฟีเจอร์ใหม่เช่น-คูปองส่วนลด-จะแก้ที่ไหนบ้าง)

---

## หมวด 1: ภาพรวมระบบ

---

### Q: โปรเจกต์นี้ทำอะไร อธิบายให้ฟังหน่อย

A: โปรเจกต์นี้คือ Backend ของร้านขายของออนไลน์ ทำหน้าที่เป็น "ครัว" ที่รับคำสั่งจากหน้าเว็บ แล้วไปดึงหรือบันทึกข้อมูลใน MongoDB ระบบรองรับการสมัครสมาชิก เข้าสู่ระบบ ดูสินค้า ใส่ตะกร้า และสั่งซื้อได้ โดยแบ่งผู้ใช้เป็น 3 ระดับคือ ผู้เยี่ยมชม (ดูได้อย่างเดียว), user ทั่วไป (สั่งซื้อได้), และ admin (จัดการระบบได้)

---

### Q: ใช้ Technology อะไรบ้าง และเลือกเพราะอะไร?

A:
- **Node.js + Express** — เป็น framework ที่เขียน JavaScript ฝั่ง server ได้ เร็วและ community ใหญ่
- **MongoDB + Mongoose** — database แบบ NoSQL เก็บข้อมูลเป็น document คล้าย JSON ยืดหยุ่นกว่า SQL ในช่วง prototype
- **JWT** — ใช้สำหรับ authentication แบบ stateless ไม่ต้องเก็บ session ใน server
- **bcrypt** — เข้ารหัสรหัสผ่านก่อนเก็บลง database
- **helmet + cors + rate-limit** — ความปลอดภัยพื้นฐาน

---

### Q: ไฟล์ server.js ทำอะไร?

A: เป็นจุดเริ่มต้นของระบบทั้งหมด ทำหน้าที่ตั้งค่า middleware ทุกตัว เชื่อมต่อ database และเปิด server รับ request ทุก request ที่เข้ามาต้องผ่าน server.js ก่อนเสมอ เหมือนยามหน้าประตูที่ตรวจสอบก่อนให้เข้า

---

### Q: Middleware คืออะไร ในโปรเจกต์นี้ใช้อะไรบ้าง?

A: Middleware คือฟังก์ชันที่ "คั่นกลาง" ระหว่าง request กับ controller ทำหน้าที่ตรวจสอบหรือแปลงข้อมูลก่อนส่งต่อ ในโปรเจกต์นี้ใช้:
- `helmet` — เพิ่ม security headers
- `cors` — กำหนดว่าหน้าเว็บไหนเรียก API ได้
- `express.json()` — แปลง request body เป็น JavaScript object
- `cookieParser` — อ่าน cookie จาก request
- `limiter` — จำกัดจำนวน request ต่อ IP
- `authUser` — ตรวจสอบ JWT token
- `adminOnly` — ตรวจสอบว่าเป็น admin
- `errorHandler` — จัดการ error ทุกประเภท

---

## หมวด 2: Authentication และความปลอดภัย

---

### Q: ระบบ Login ทำงานยังไง?

A: เมื่อ user ส่ง email และ password มา ระบบจะ:
1. หา user จาก email ใน database
2. ใช้ bcrypt เปรียบเทียบ password ที่ส่งมากับที่เข้ารหัสไว้
3. ถ้าถูกต้อง → สร้าง JWT token ที่บรรจุ userId และ role
4. ฝัง token ใน Cookie แบบ httpOnly
5. ส่งข้อมูล user กลับไป (ไม่มี password)

---

### Q: JWT คืออะไร ทำไมไม่ใช้ Session?

A: JWT (JSON Web Token) คือ "บัตรผ่าน" ดิจิทัลที่เก็บข้อมูลไว้ในตัวเอง เมื่อ login สำเร็จ server สร้าง token แล้วส่งให้ user เก็บไว้ ครั้งถัดไปที่ user ส่ง request มา ยื่น token มาด้วย server แค่ตรวจสอบลายเซ็น ไม่ต้องเก็บอะไรไว้ใน server เลย

เปรียบกับ Session คือ session ต้องเก็บข้อมูลไว้ใน server memory ถ้า server หลายตัว (scale out) จะมีปัญหา JWT แก้ปัญหานี้เพราะ stateless

---

### Q: ทำไมถึงเก็บ Token ใน Cookie แทนที่จะเก็บใน localStorage?

A: Cookie แบบ `httpOnly: true` ทำให้ JavaScript ฝั่งหน้าเว็บอ่านค่าไม่ได้เลย ป้องกัน XSS attack ที่แฮกเกอร์แทรก script เข้ามาขโมย token ส่วน localStorage อ่านได้จาก JavaScript ทุกบรรทัด ถ้าเว็บโดน XSS token หาย

---

### Q: bcrypt คืออะไร ทำไมต้องใช้แทนการเข้ารหัสแบบอื่น?

A: bcrypt เป็นอัลกอริทึมที่ออกแบบมาเฉพาะสำหรับเข้ารหัสรหัสผ่าน มี 2 คุณสมบัติพิเศษ คือ:
1. **One-way** — แปลงแล้วถอดกลับไม่ได้ เปรียบเทียบได้แต่ถอดไม่ได้
2. **Salt** — เพิ่มข้อมูลสุ่มก่อนเข้ารหัส ทำให้ password เดียวกันได้ผลต่างกันทุกครั้ง ป้องกัน rainbow table attack

ในโค้ดใช้ `cost factor = 12` หมายถึงให้ระบบทำงานหนักพอสมควรเพื่อชะลอ brute force

---

### Q: authUser และ adminOnly ต่างกันยังไง?

A:
- `authUser` — ตรวจว่ามี token ที่ valid ไหม ถ้าผ่านจะฝัง `req.user = { userId, role }` ให้ controller ใช้ต่อ
- `adminOnly` — ตรวจ `req.user.role` ว่าเป็น "admin" ไหม ต้องใช้ต่อจาก authUser เสมอ

เปรียบได้กับ authUser = เช็คบัตรประชาชน, adminOnly = เช็คว่าเป็น VIP หรือเปล่า

---

### Q: Token หมดอายุยังไง และจัดการยังไง?

A: Token ตั้ง `expiresIn: "1h"` และ Cookie ตั้ง `maxAge: 60 * 60 * 1000` (1 ชั่วโมงเป็น milliseconds) เมื่อ token หมดอายุ authUser จะ verify ไม่ผ่าน → ส่งกลับ 401 Unauthorized → หน้าเว็บจะ redirect ไปหน้า login ใหม่

---

### Q: Rate Limiter ทำงานยังไง ทำไมตั้ง 500 ครั้ง?

A: Rate Limiter นับ request จาก IP เดียวกัน ถ้าเกิน 500 ครั้งใน 15 นาที จะส่ง 429 Too Many Requests กลับไปทันที ป้องกัน brute force (ลอง password ซ้ำๆ) และ DDoS เหตุผลที่ตั้ง 500 เพราะเป็น project ที่ frontend เรียก API ค่อนข้างถี่ ตัวเลขนี้สมดุลระหว่างความปลอดภัยและ user experience

---

## หมวด 3: สินค้าและหมวดหมู่

---

### Q: Soft Delete คืออะไร ทำไมไม่ลบจริง?

A: Soft Delete คือการ "ซ่อน" แทนที่จะ "ลบ" โดยเปลี่ยน `isActive: false` แทนที่จะใช้ `deleteOne()`

เหตุผล:
1. ออเดอร์เก่าที่ซื้อสินค้านั้นไปแล้วยังหาข้อมูลสินค้าได้
2. Admin ยังเห็นสินค้าที่ซ่อนไว้ใน `/api/admin/products`
3. ถ้าลบผิดยังกู้คืนได้

ลูกค้าทั่วไปจะไม่เห็นสินค้าที่ `isActive: false` เพราะ query กรอง `{ isActive: true }` เสมอ

---

### Q: Pagination คืออะไร ทำไมต้องมี?

A: Pagination คือการแบ่งผลลัพธ์เป็นหน้าๆ แทนที่จะส่งข้อมูลทั้งหมดมาครั้งเดียว

สูตร: `skip = (page - 1) * limit`
- หน้า 1: skip 0, เอา 8 ชิ้น
- หน้า 2: skip 8, เอา 8 ชิ้น
- หน้า 3: skip 16, เอา 8 ชิ้น

ถ้าไม่มี pagination และมีสินค้า 10,000 ชิ้น server ต้องส่งข้อมูลมหาศาลทุกครั้ง ทั้งช้าและกิน memory

---

### Q: ทำไม categoryId ถึงเก็บใน Product แทนที่จะเก็บ products ไว้ใน Category?

A: นี่คือ design pattern ของ MongoDB แบบ "reference" — Product เก็บ ObjectId ของ Category ไว้ เมื่อต้องการข้อมูล category ก็ populate ได้ วิธีนี้ดีกว่าเก็บ array ของ products ใน category เพราะถ้ามีสินค้าพันชิ้น document ของ category จะใหญ่มากและ update ยาก

---

### Q: Category ไม่มี auth guard ปัญหาคืออะไร?

A: ในโค้ดจริง `categories.routes.js` ไม่มี `authUser` หรือ `adminOnly` เลย ทุกคนแม้ไม่ login ก็สร้าง/แก้/ลบ category ได้ นี่คือ **security bug** ที่ถ้าแก้ไขควรเพิ่ม:

```js
router.post("/", authUser, adminOnly, createCategory);
router.put("/:id", authUser, adminOnly, updateCategory);
router.delete("/:id", authUser, adminOnly, deleteCategory);
```

---

## หมวด 4: ตะกร้าสินค้า

---

### Q: ตะกร้าเก็บข้อมูลอะไรบ้าง?

A: Cart เก็บ userId (เจ้าของตะกร้า) และ items array ที่แต่ละ item มี:
- `productId` — อ้างอิงสินค้า
- `quantity` — จำนวน
- `price` — ราคา ณ ตอนที่ใส่ตะกร้า
- `name` — ชื่อสินค้า
- `imageUrl` — รูปภาพ

user 1 คน มีตะกร้าได้แค่ 1 ใบ (unique: true บน userId)

---

### Q: addToCart กับ updateCartQuantity ต่างกันยังไง?

A:
- `addToCart` — เพิ่มสินค้าเข้าตะกร้า ถ้ามีอยู่แล้วให้บวกจำนวนเพิ่ม เช่น มี 2 ชิ้น เพิ่ม 3 → ได้ 5
- `updateCartQuantity` — ปรับจำนวนแบบ delta (เพิ่ม/ลด) เช่น ส่ง -1 มา → ลด 1 ชิ้น
- `editCartItem` — กำหนดจำนวนตรงๆ เช่น ส่ง 4 มา → ตั้งเป็น 4 เลย ไม่ว่าจะมีกี่ชิ้นอยู่เดิม

---

### Q: ระบบ Global Stock Reservation ทำงานยังไง อธิบายได้ไหม?

A: ปัญหา: สินค้ามี stock 5 ชิ้น User A ใส่ตะกร้า 3 ชิ้น User B อยากใส่อีก 4 ชิ้น ถ้าเช็คแค่ `product.quantity = 5` ดูเหมือนพอ แต่จริงๆ ไม่พอ

วิธีแก้: ก่อนอนุญาตให้ใส่ตะกร้า ระบบนับว่าตอนนี้มีใครจองสินค้านี้ไว้เท่าไรแล้ว (ทั้งใน Cart และ Pending Orders)

```
สูตร:
globalUnitsHeld       = ของในตะกร้าทุก user + Pending Orders ทุกออเดอร์
totalReservedByOthers = globalUnitsHeld - ของในตะกร้าเรา
realAvailableStock    = product.quantity - totalReservedByOthers
```

ถ้า realAvailableStock < จำนวนที่ขอ → ปฏิเสธ

---

### Q: ทำไมตะกร้าต้องมี TTL? TTL คืออะไร?

A: TTL (Time To Live) คือการตั้งให้ข้อมูลหมดอายุและถูกลบอัตโนมัติ ตะกร้าตั้ง TTL 86,400 วินาที (1 วัน) บน field `updatedAt`

ถ้าไม่ทำ: มี user ล้านคนใส่ตะกร้าทิ้งไว้ไม่ checkout → ข้อมูลขยะค้างใน database → ช้าลงเรื่อยๆ TTL ช่วยล้างอัตโนมัติโดยไม่ต้องเขียนโค้ดเพิ่ม

---

### Q: getCart ทำ "cleanup" อะไร?

A: ตอน admin soft delete สินค้า สินค้านั้นยังอยู่ในตะกร้าของ user ที่ใส่ไว้ก่อนหน้า เมื่อ user เปิดดูตะกร้า ระบบจะ filter เอา item ที่ productId = null ออก (เกิดจาก populate แล้วหาสินค้าไม่เจอ) แล้ว save กลับ เพื่อไม่ให้มีสินค้าผีค้างในตะกร้า

---

## หมวด 5: คำสั่งซื้อ

---

### Q: ทำไม checkout ต้องเช็ค stock อีกรอบทั้งที่เช็คตอนใส่ตะกร้าไปแล้ว?

A: เพราะช่วงเวลาระหว่างที่ใส่ตะกร้ากับ checkout อาจนานหลายชั่วโมง ระหว่างนั้นอาจมีคนอื่น checkout ไปก่อน หรือ admin ตัด stock ลง การเช็คซ้ำตอน checkout คือ "ด่านสุดท้าย" ก่อนสร้างออเดอร์จริง

---

### Q: ทำไมออเดอร์ถึง copy ที่อยู่ไว้ในตัวเองแทนที่จะเก็บแค่ addressId?

A: เพราะที่อยู่ของ user เปลี่ยนได้ตลอด ถ้าเก็บแค่ addressId แล้ว user ไปแก้ที่อยู่ ออเดอร์เก่าจะแสดงที่อยู่ใหม่ซึ่งผิด เรียกวิธีนี้ว่า **historical snapshot** — เก็บข้อมูล ณ เวลานั้นไว้ตายตัว ราคาสินค้าก็ทำแบบเดียวกัน

---

### Q: MongoDB Transaction ในระบบนี้ใช้ทำอะไร?

A: ใช้ตอน admin เปลี่ยนสถานะออเดอร์เป็น Paid เพื่อตัด stock

Transaction ป้องกัน: ถ้ามีสินค้า 3 รายการในออเดอร์ และตัดได้ 2 รายการแต่รายการที่ 3 stock ไม่พอ → Transaction จะ rollback ย้อนกลับทั้ง 2 รายการแรกให้กลับเป็นเดิม ไม่มีการตัด stock บางส่วน

สรุป: ทำครบหมดหรือไม่ทำเลย ไม่มีทางกลาง

---

### Q: State Machine ของ Order คืออะไร?

A: State Machine คือกฎการเปลี่ยนสถานะที่กำหนดไว้ชัดเจนว่าสถานะไหนไปสถานะไหนได้บ้าง

```
Pending → Paid      (admin ยืนยันชำระ → ตัด stock)
Pending → Canceled  (ยกเลิกก่อนชำระ → ไม่ต้องทำอะไรกับ stock)
Paid    → Canceled  (ยกเลิกหลังชำระ → คืน stock กลับ)

ห้าม:
Paid → Pending
Canceled → Pending
```

---

### Q: ทำไม stock ถึงตัดตอน Paid ไม่ใช่ตอน checkout?

A: เพราะ Pending หมายถึง "รอชำระเงิน" ลูกค้ายังไม่ได้จ่ายจริง เหมือนจองโต๊ะอาหารแต่ยังไม่ได้นั่ง ถ้าตัด stock ตั้งแต่ checkout แล้วลูกค้าไม่จ่าย stock ก็หายไปโดยไม่มีเหตุผล ระบบใช้ Global Stock Reservation แทน เพื่อ "กั้น" stock ไว้ก่อนโดยไม่ตัดจริง

---

### Q: updateOrder ไม่มี adminOnly guard ปัญหาคืออะไร?

A: ใน `order.routes.js` บรรทัด `router.put("/:orderId", authUser, updateOrder)` ไม่มี `adminOnly` ทำให้ user ธรรมดาสามารถเรียก endpoint นี้ได้ แม้ logic ข้างใน controller จะไม่ได้แบ่งสิทธิ์เพิ่มเติม ควรเพิ่ม `adminOnly` เข้าไปเพื่อป้องกัน user เปลี่ยนสถานะออเดอร์ตัวเอง

---

### Q: getOrder ไม่เช็ค ownership ปัญหาคืออะไร?

A: `getOrder` แค่ findById ตาม orderId ที่ส่งมา ไม่เช็คว่าเป็นออเดอร์ของ user ที่ขอหรือเปล่า ทำให้ user A รู้ orderId ของ user B แล้วดูออเดอร์ user B ได้ ควรเพิ่มเงื่อนไข: ถ้าไม่ใช่ admin ต้องเช็คว่า `order.userId === req.user.userId`

---

## หมวด 6: Database และ Mongoose

---

### Q: ObjectId คืออะไร?

A: ObjectId คือ ID ที่ MongoDB สร้างอัตโนมัติให้ทุก document มีรูปแบบ 24 ตัวอักษร hex เช่น `507f1f77bcf86cd799439011` ประกอบด้วย timestamp + machine ID + random ทำให้ unique ทั่วโลก ในโค้ดใช้เชื่อมความสัมพันธ์ระหว่าง collection เช่น cart เก็บ `productId` เป็น ObjectId เพื่ออ้างอิงกลับไปที่ product

---

### Q: populate คืออะไร?

A: ปกติ Mongoose เก็บแค่ ObjectId ของ document อื่น populate คือคำสั่งให้ Mongoose ไปดึงข้อมูลจริงของ ObjectId นั้นมาแสดงแทน

ตัวอย่าง: cart.items มีแค่ `productId: "507f..."` พอ populate ก็กลายเป็นข้อมูลสินค้าเต็มๆ เหมือน SQL JOIN

---

### Q: timestamps: true ทำอะไร?

A: เพิ่ม field `createdAt` และ `updatedAt` ให้กับทุก document อัตโนมัติ โดยที่ไม่ต้องเขียนโค้ดเพิ่ม MongoDB จัดการให้เอง ใช้สำหรับเรียงออเดอร์จากใหม่สุด หรือดูว่า document ถูกแก้ไขล่าสุดเมื่อไร

---

### Q: enum ใน Schema คืออะไร?

A: enum คือการจำกัดว่า field นั้นรับค่าได้แค่อะไรบ้าง เช่น `status` รับได้แค่ "Pending", "Paid", "Canceled" ถ้าส่งค่าอื่นมา Mongoose จะ throw ValidationError อัตโนมัติ ป้องกันข้อมูลผิดรูปแบบเข้า database

---

### Q: pre save hook ทำงานยังไง?

A: pre save hook คือโค้ดที่รันอัตโนมัติก่อน `.save()` ทุกครั้ง ในโปรเจกต์นี้ใช้ใน userSchema เพื่อ hash password ก่อนบันทึก

```js
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;  // ถ้า password ไม่ได้เปลี่ยน ข้ามไป
  this.password = await bcrypt.hash(this.password, 12);
});
```

`this.isModified("password")` ตรวจว่า password ถูกแก้ไขใน request นี้ไหม ถ้าแก้แค่ username ไม่ต้อง hash ซ้ำ

---

### Q: Aggregate Pipeline คืออะไร?

A: Aggregate Pipeline คือการประมวลผลข้อมูลใน MongoDB หลายขั้นต่อกัน เหมือน pipeline โรงงาน ข้อมูลเข้า stage แรก ได้ผลลัพธ์ → ส่งต่อ stage ถัดไป

ในโปรเจกต์นี้ใช้ใน `stock.utils.js`:
1. `$unwind` — แตก array items ออกเป็นแถวๆ
2. `$match` — กรองเฉพาะสินค้าที่ต้องการ
3. `$group` — รวมจำนวนทั้งหมด

และใน `admin.controller.js` ใช้คำนวณรายได้รวม:
1. `$match` — กรองเฉพาะ Paid
2. `$group` — รวม total ทั้งหมด

---

## หมวด 7: Architecture และ Design

---

### Q: ทำไมแบ่งโค้ดเป็น routes / controller / model?

A: เป็น pattern ชื่อ MVC (Model-View-Controller) แบ่งความรับผิดชอบให้ชัดเจน:
- **Model** — โครงสร้างข้อมูลและ validation (ไฟล์ `.model.js`)
- **Controller** — logic การทำงาน รับ request → ประมวลผล → ส่ง response (ไฟล์ `.controller.js`)
- **Routes** — กำหนดว่า URL ไหนเรียก controller ไหน ใช้ middleware อะไร (ไฟล์ `.routes.js`)

ข้อดี: แก้ไขแต่ละส่วนได้อิสระ เช่น เปลี่ยน database ก็แก้แค่ model, เปลี่ยน business logic ก็แก้แค่ controller

---

### Q: Promise.all ในโค้ด admin ใช้ทำอะไร ทำไมไม่รอทีละอัน?

A: `Promise.all` รัน async operation หลายอันพร้อมกัน แทนที่จะรอทีละอัน

ถ้าแต่ละ query ใช้เวลา 100ms:
- รันทีละอัน 4 อัน = 400ms รวม
- รันพร้อมกัน 4 อัน = ~100ms (เท่ากับอันที่ช้าที่สุด)

ใช้ใน `getAdminStats` ที่ต้องดึงข้อมูล 4 อย่างพร้อมกัน (product count, user count, order count, revenue)

---

### Q: next(error) ใน controller คืออะไร?

A: Express มี parameter พิเศษชื่อ `next` เมื่อเรียก `next(error)` Express จะข้าม middleware ปกติทั้งหมดแล้วกระโดดไปที่ error handler โดยตรง ซึ่งในโปรเจกต์นี้คือ `errorHandler` ใน `error.middleware.js` วิธีนี้ทำให้ไม่ต้องเขียน error response ซ้ำในทุก controller

---

### Q: ทำไม routes ต้องเรียง `/me` ก่อน `/:id`?

A: Express จับคู่ route จากบนลงล่าง ถ้า `/:id` อยู่ก่อน Express จะมองว่า `/me` คือ id = "me" แล้วพยายามหา user id = "me" ซึ่งไม่มี การเรียง `/me` ก่อน `/:id` ทำให้ Express จับ `/me` ถูก route ก่อน แล้วถ้าไม่ match ค่อยไปจับ `/:id`

---

### Q: `select: false` บน password field ทำอะไร?

A: ปกติ `User.find()` จะ return ทุก field รวมถึง password ด้วย `select: false` ทำให้ password ไม่ถูกดึงออกมาโดย default ต้องระบุ `.select("+password")` ถึงจะได้มา ซึ่งในโค้ดทำแค่ตอน login เพื่อเทียบรหัสผ่าน ป้องกันรหัสผ่านรั่วโดยไม่ตั้งใจ

---

## หมวด 8: คำถามเชิง Concept

---

### Q: ถ้า MongoDB ล่มตอน transaction กำลังรันอยู่ จะเกิดอะไรขึ้น?

A: MongoDB ออกแบบมาให้ transaction atomic — ถ้า connection หาย session จะ timeout และ transaction จะ abort อัตโนมัติ ข้อมูลจะกลับสู่สถานะก่อนเริ่ม transaction ไม่มีข้อมูลค้างกลางทาง ในโค้ดยังมี try-catch ที่เรียก `session.abortTransaction()` ในกรณี error ด้วย

---

### Q: ถ้า user 2 คน checkout สินค้าเดิมพร้อมกันพอดี จะเกิดอะไรขึ้น?

A: ทั้ง 2 คน checkout ผ่าน (สร้าง Order ทั้งคู่) เพราะ checkout ไม่ตัด stock จริง แต่เมื่อ admin Paid ออเดอร์แรก stock ถูกตัด พอ Paid ออเดอร์ที่สอง MongoDB Transaction ใช้ `$gte: item.quantity` เช็คพร้อมกับตัด หาก stock ไม่พอ transaction จะ abort และ return error ว่า "Inventory deduction failed"

---

### Q: seed-users-mockdata.js ใช้ทำอะไร รันตอนไหน?

A: เป็น script สำหรับสร้างข้อมูลทดสอบ (mock data) รันด้วยคำสั่ง `npm run userseed` จะสร้าง user 9 คนและ admin 1 คนใน database ถ้า email ซ้ำจะข้ามไปไม่ error ใช้ตอนตั้งค่า development environment ใหม่ ไม่ได้รันใน production

---

### Q: CORS คืออะไร ทำไม backend ต้องกำหนด?

A: CORS (Cross-Origin Resource Sharing) คือกลไกของ browser ที่บล็อก request จากเว็บหนึ่งไปยังอีก domain หนึ่ง โดย default ถ้าไม่ตั้งค่า browser จะบล็อกทุก request ที่ข้าม origin

Backend ต้องกำหนดว่า origin ไหนอนุญาต เพราะ browser จะส่ง header `Origin` มาก่อน server ตอบว่าอนุญาตหรือเปล่า ถ้าไม่อนุญาต browser จะบล็อก response ทิ้ง

ในโปรเจกต์นี้อนุญาต localhost (development) และ vercel domains (production) พร้อม `credentials: true` เพื่อให้ส่ง cookie ข้าม origin ได้

---

### Q: ถ้าอยากเพิ่มฟีเจอร์ใหม่เช่น "คูปองส่วนลด" จะแก้ที่ไหนบ้าง?

A: ต้องแก้หลายจุด:
1. สร้าง `coupon.model.js` — เก็บรหัสคูปอง, ส่วนลด, วันหมดอายุ
2. สร้าง `coupon.controller.js` — logic ตรวจสอบและใช้คูปอง
3. สร้าง `coupon.routes.js` — กำหนด endpoint
4. แก้ `routes/index.js` — เพิ่ม route ใหม่
5. แก้ `order.controller.js` ใน createOrder — รับ couponCode จาก body แล้วคำนวณส่วนลด
6. แก้ `order.model.js` — เพิ่ม field `discount` และ `couponCode`

---

*ถ้ามีคำถามอื่นเพิ่มเติมหรืออยากให้ขยายความข้อไหน บอกได้เลย*
