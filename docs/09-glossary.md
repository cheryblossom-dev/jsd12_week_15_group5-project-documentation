# อภิธานศัพท์ (Glossary)

รวมคำศัพท์เทคนิคทั้งหมดในโปรเจกต์นี้ อธิบายสำหรับคนที่ไม่เคยเขียน backend มาก่อน

---

### พื้นฐานการเขียนโปรแกรม

| คำศัพท์ | คำอธิบาย (ง่ายมาก) | อุปมา | ใช้ในโปรเจกต์นี้ |
|---------|-------------------|-------|----------------|
| **Backend** | ส่วนที่ทำงานอยู่หลังบ้าน ผู้ใช้ไม่เห็น | พนักงานในร้านที่ทำอาหารอยู่หลังร้าน | โปรเจกต์นี้คือ backend ทั้งหมด |
| **Frontend** | ส่วนที่ผู้ใช้เห็นและคลิก | เมนูอาหารที่ลูกค้าดูและสั่ง | React/Vue app อีกโปรเจกต์ |
| **Server** | คอมพิวเตอร์ที่รันโปรแกรมตลอด 24 ชม. | เครื่องทำน้ำแข็งที่ทำงานตลอดเวลา | Express server ใน `server.js` |
| **API (Application Programming Interface)** | ช่องทางให้โปรแกรมคุยกัน | พนักงานเสิร์ฟที่รับออเดอร์จากโต๊ะ | ทุก URL ใน `routes/` |
| **HTTP (HyperText Transfer Protocol)** | ภาษาที่ browser ใช้ขอข้อมูลจาก server | ภาษาที่ลูกค้าใช้สั่งอาหาร | Request/Response ทุกครั้ง |
| **JSON (JavaScript Object Notation)** | รูปแบบการเขียนข้อมูลที่อ่านง่าย | ใบสั่งอาหารที่มีรูปแบบชัดเจน | ทุก response จาก API |

### ความปลอดภัย

| คำศัพท์ | คำอธิบาย (ง่ายมาก) | อุปมา | ใช้ในโปรเจกต์นี้ |
|---------|-------------------|-------|----------------|
| **JWT (JSON Web Token)** | ข้อความดิจิทัลที่พิสูจน์ตัวตนได้ | บัตรผ่านพนักงานที่มีรูปถ่าย | `authUser` middleware ตรวจ token |
| **Token** | ข้อความลับที่ server สร้างให้ตอนล็อกอิน | กำไลข้อความที่ร้านให้ตอนเข้าสวนสนุก | `accessToken` ใน cookie |
| **Cookie** | ข้อมูลเล็กๆ ที่ browser เก็บไว้ | กระดาษโน้ตที่แปะไว้ใน browser | เก็บ JWT token |
| **httpOnly** | cookie ที่ JavaScript อ่านไม่ได้ | กระดาษโน้ตที่ซ่อนไว้ไม่ให้ใครเห็น | ป้องกัน XSS ขโมย token |
| **CORS (Cross-Origin Resource Sharing)** | กฎว่า domain ไหนเรียก API ได้บ้าง | รปภ.หน้าหมู่บ้านที่เช็คทะเบียนรถ | `cors.config.js` |
| **bcrypt** | ตัวเข้ารหัส password | เครื่องปั่นที่ปั่น password ให้เละจนอ่านกลับไม่ได้ | `user.model.js` pre-save hook |
| **Salt Rounds** | จำนวนรอบในการเข้ารหัส ยิ่งมากยิ่งช้าแต่ปลอดภัย | จำนวนรอบปั่นผสมที่เครื่องปั่น | `bcrypt.hash(password, 12)` |
| **XSS (Cross-Site Scripting)** | การโจมตีโดยแทรก code ผ่าน input | ปลอมแปลงเป็นลูกค้าส่งใบสั่งอาหารปลอม | `helmet()` + httpOnly cookie |

### ฐานข้อมูล

| คำศัพท์ | คำอธิบาย (ง่ายมาก) | อุปมา | ใช้ในโปรเจกต์นี้ |
|---------|-------------------|-------|----------------|
| **MongoDB** | ฐานข้อมูลแบบ NoSQL เก็บเป็นเอกสาร JSON | ตู้เอกสารที่มีแฟ้มหลายแฟ้ม | ใช้เก็บข้อมูลทั้งหมด |
| **Mongoose** | ตัวช่วยคุยกับ MongoDB เป็นภาษา JS | ล่ามที่แปลภาษา JS → MongoDB | `models/` ทุกไฟล์ |
| **Schema** | โครงสร้างของข้อมูลว่ามี field อะไรบ้าง | แบบฟอร์มที่ต้องกรอกให้ถูกต้อง | `product.model.js`, `user.model.js` |
| **Model** | ตัวแทนของ collection ใช้ query ข้อมูล | เจ้าหน้าที่ที่คอยค้นแฟ้มให้ | `User.find()`, `Product.create()` |
| **Collection** | กลุ่มเอกสารใน MongoDB (เหมือน table ใน SQL) | ตู้แฟ้มเอกสาร | `users`, `products`, `orders` |
| **Document** | ข้อมูล 1 รายการ (เหมือน row ใน SQL) | แฟ้ม 1 อันในตู้ | user 1 คน, product 1 ชิ้น |
| **ObjectId** | รหัสประจำตัว 24 หลักของ MongoDB | เลขบัตร ปชช. ของแต่ละ document | `_id` ทุกอันในฐานข้อมูล |
| **Populate** | การดึงข้อมูลจากอีก collection มาแปะให้ | การเปิดแฟ้มแล้วเอาข้อมูลจากอีกตู้มาแปะ | `Cart.find().populate("items.productId")` |
| **Aggregate** | การทำขั้นตอนซับซ้อนกับข้อมูลหลาย document | สายพานการผลิตที่มีหลายสถานี | `getGlobalUnitsReserved()` |
| **TTL Index** | การลบข้อมูลอัตโนมัติเมื่อเวลาผ่านไป | กระดาษโน้ตที่หายไปเองหลังจาก 24 ชม. | cart model TTL 1 วัน |
| **Soft Delete** | การ "ลบ" โดยไม่ลบจริง แค่ซ่อนไว้ | การเอาสินค้าลงจากชั้นแต่ยังเก็บในโกดัง | `isActive: false` ใน product |

### Express & Middleware

| คำศัพท์ | คำอธิบาย (ง่ายมาก) | อุปมา | ใช้ในโปรเจกต์นี้ |
|---------|-------------------|-------|----------------|
| **Express** | Framework สำหรับสร้าง server | ชุดเครื่องมือทำอาหารครบชุด | `server.js` |
| **Middleware** | ฟังก์ชันที่ทำงานระหว่าง request → response | ด่านตรวจต่างๆ ก่อนเข้าเมือง | `authUser`, `rateLimiter`, `errorHandler` |
| **Route** | เส้นทาง URL ที่ server รู้จัก | ป้ายบอกทางในเมือง | `routes/` ทุกไฟล์ |
| **Controller** | ฟังก์ชันที่ทำงานจริงๆ เมื่อ request มาตาม route | พนักงานที่ทำงานตามที่ได้รับคำสั่ง | controllers ทุกไฟล์ |
| **Router** | ตัวจัดกลุ่ม routes | ป้ายรวมเส้นทางในแผนที่ | `router.use("/api", apiRoutes)` |
| **Request (req)** | ข้อมูลที่ client ส่งมาให้ server | ใบคำสั่งซื้อของลูกค้า | `req.body`, `req.params`, `req.query` |
| **Response (res)** | ข้อมูลที่ server ส่งกลับไป | อาหารที่เสร็จแล้วส่งกลับไปที่โต๊ะ | `res.json()`, `res.status()` |
| **Environment Variable** | ตัวแปรที่ตั้งค่าไว้นอกโค้ด | คู่มือลับที่บอกพนักงานแต่ละสาขา | `.env` file |
| **dotenv** | ตัวอ่าน `.env` file | พนักงานเปิดซองอ่านคู่มือลับ | `import "dotenv/config"` |

### HTTP Status Codes

| รหัส | ชื่อ | อธิบายง่ายมาก | เหมือนตอน... |
|------|-----|--------------|-------------|
| 200 | OK | สำเร็จ | สั่งข้าวผัดแล้วได้ข้าวผัด |
| 201 | Created | สร้างสำเร็จ | สมัครสมาชิกแล้วได้เลขสมาชิก |
| 400 | Bad Request | ส่งข้อมูลผิด | สั่ง "ข้าว" แต่ร้านไม่มีเมนูนี้ |
| 401 | Unauthorized | ไม่ได้ล็อกอิน | ไม่มีบัตรพนักงานเดินเข้าร้าน |
| 403 | Forbidden | ล็อกอินแล้ว แต่ไม่มีสิทธิ์ | มีบัตรพนักงานแต่เข้าห้อง CEO ไม่ได้ |
| 404 | Not Found | ไม่เจอข้อมูล | เรียกหาพนักงานที่ไม่มีในร้าน |
| 429 | Too Many Requests | ส่ง request ถี่เกินไป | กดกริ่งที่โต๊ะ 500 ครั้งใน 15 นาที |
| 500 | Internal Server Error | error ที่ server คาดไม่ถึง | ไฟไหม้ครัว — พนักงานรับมือไม่ทัน |

### Library ที่ใช้ในโปรเจกต์นี้

| ชื่อ | เอาไว้ทำอะไร | อุปมา |
|------|-------------|-------|
| **express** | สร้าง server และ route | โครงสร้างร้านอาหารทั้งหมด |
| **mongoose** | คุยกับ MongoDB | ล่ามภาษา JS → MongoDB |
| **jsonwebtoken** | สร้างและตรวจ JWT | เครื่องทำบัตรพนักงาน |
| **bcrypt** | เข้ารหัส password | เครื่องปั่นที่ปั่นจนอ่านกลับไม่ได้ |
| **cors** | จัดการ CORS | รปภ.ที่เช็คทะเบียนรถเข้า |
| **helmet** | ป้องกัน security header | ชุดเกราะป้องกัน server |
| **cookie-parser** | อ่าน cookie | เครื่องอ่านกระดาษโน้ต |
| **express-rate-limit** | จำกัด request | ระบบนับว่ากดกริ่งกี่ครั้ง |
| **dotenv** | อ่าน `.env` | พนักงานเปิดซองอ่านคู่มือลับ |


---

## 🧠 Deep Dive — อธิบาย Concept สำคัญแบบละเอียด

> สำหรับคนที่อยากเข้าใจลึกขึ้นว่าโค้ดที่เห็นทำงานยังไง
> แต่ละ concept มีตัวอย่างโค้ด + อธิบายทีละบรรทัด

### 1. `async / await` — รอของแบบไม่บล็อก

**ปัญหาที่แก้:** การรอ I/O (เช่น query DB) ถ้าไม่มี async/await โค้ดจะรอ MongoDB ตอบก่อนถึงไปต่อ → server จะค้างทั้งระบบ

**วิธีแก้:** `async/await` = "ขอรอ แต่ไม่ขวางคนอื่น"

```js
export const getUsers = async (req, res, next) => {
    try {
        const allUsers = await User.find();  // ← await = "รอ DB ตอบก่อน"
        // โค้ดข้างล่างจะรันต่อเมื่อ await เสร็จแล้วเท่านั้น
        return res.status(200).json({ success: true, data: allUsers });
    } catch (error) {
        next(error);
    }
};
```
*(จาก `user.controller.js`)*

**อธิบาย:**
- `async` = ทำให้ function คืนค่า Promise เสมอ
- `await` = รอ Promise จบ ค่อยเอาค่ามาใช้
- ขณะที่ `await` รอ — server ยังรับ request อื่นได้ (non-blocking)
- ถ้าไม่ใส่ `await` → ได้ Promise ทั้งดุ้น ไม่ใช่ข้อมูลจริง
- ถ้าลืมใส่ `async` → SyntaxError
- Error: ถ้าไม่ใช้ try/catch → promise จะ reject แล้ว crash

```
async/await เหมือนกับ:
- สั่งข้าวผัด (request)
- บอกว่า "เดี๋ยวผมรอหนะ" (await)
- แต่ระหว่างรอ ก็เปิดมือถือเล่นไปเรื่อยๆ (server ยังรับ request อื่นได้)
- พอข้าวเสร็จ (Promise resolve) → ก็กินต่อ
```

### 2. `Destructuring` — แกะกล่องข้อมูล

**แบบปกติ (ไม่ใช้ destructure):**
```js
const productname = req.body.productname;
const price = req.body.price;
const categoryId = req.body.categoryId;
```

**แบบ destructure (ใช้ในโปรเจกต์นี้):**
```js
const { productname, price, categoryId } = req.body;
// JS จะ "แกะ" object โดยอัตโนมัติ → สร้างตัวแปรชื่อเดียวกับ key
```
*(จาก `product.controller.js`)*

**รูปแบบอื่นๆ ที่ใช้ในโปรเจกต์:**

```js
// Destructure จาก req.params
const { id } = req.params;
// (จาก product.controller.js)

// Destructure จาก req.query พร้อม default value
const { page = 1, limit = 8 } = req.query;
// ถ้าไม่ส่ง page มา → ใช้ 1 (จาก product.controller.js)

// Destructure พร้อม rename ตอน import
import { router as productsRouter } from "./products.routes.js";
// (จาก routes/index.js)
```

**อธิบาย:**
- `const { a, b } = obj` = `const a = obj.a; const b = obj.b`
- ใช้กับ array ได้: `const [a, b] = [1, 2, 3]` → a = 1, b = 2
- Nested destructuring: `const { address: { label } } = req.body`
- Default value: `const { page = 1 } = req.query` (ถ้าไม่ส่งมา → ใช้ 1)
- Rename: `const { productname: name } = req.body` → เปลี่ยนชื่อตัวแปร

### 3. `Spread Operator (...)`

**Object spread — คัดลอก object (ใช้ในโปรเจกต์):**
```js
const userObj = typeof data.toObject === "function" ? data.toObject() : { ...data };
// { ...data } = เอาทุก field ใน data มาวางใน object ใหม่
// เหมือน copy data แต่ไม่ reference เดิม
```
*(จาก `user.controller.js` — ฟังก์ชัน `hidePassword`)*

**อธิบาย:**
- `{ ...obj }` = shallow copy (ลอกเฉพาะ layer แรก)
- `[...arr]` = copy array
- ใช้ merge object: `{ ...a, ...b }` = เอาทุก field จาก a และ b มารวม

### 4. `Optional Chaining (?.)`

**ใช้ในโปรเจกต์นี้:**
```js
if (req.user?.role !== "admin") { ... }
// req.user?.role =
//   ถ้า req.user เป็น null/undefined → return undefined (ไม่ crash)
//   ถ้า req.user มีค่า → return req.user.role
```
*(จาก `authUser.js` — middleware `adminOnly`)*

**ตัวอย่างอื่น:**
```js
const totalRevenue = revenueResult[0]?.total ?? 0;
// revenueResult[0]?.total → ถ้า array ว่าง → undefined (ไม่ crash)
```
*(จาก `admin.controller.js`)*

**อธิบาย:**
- ป้องกัน error ตอนพยายาม access property ของ null/undefined
- เขียนยาวๆ = `if (req.user && req.user.role !== "admin")`

### 5. `try / catch / next` — Error Handling Pattern

**pattern หลักที่ใช้ทุก controller ในโปรเจกต์นี้:**
```js
try {
    const products = await Product.find(filter);
    return res.status(200).json({ success: true, data: products });
} catch (error) {
    next(error);  // ← ส่ง error ไปให้ errorHandler middleware จัดการต่อ
}
```
*(จาก `product.controller.js` — `getProducts`)*

**อธิบาย:**
- `try { }` = ลองทำโค้ดในนี้ก่อน
- `catch (error) { }` = ถ้ามี error เกิดขึ้นใน try → วิ่งมาที่นี่
- `next(error)` = ส่ง error ต่อไปยัง middleware ถัดไป (errorHandler)
- ใน errorHandler จะ format error ให้สวยงาม แล้วส่งกลับ frontend
- ถ้าไม่ใช้ try/catch: error จะทำให้ server crash

### 6. `Arrow Function vs Function Declaration`

**Arrow function (ใช้ใน controller ส่วนใหญ่):**
```js
export const getUsers = async (req, res, next) => { ... }
```
ไม่มี `this` ของตัวเอง — ใช้ `this` จาก context ข้างนอก

**Function declaration (ใช้ใน pre-save hook):**
```js
userSchema.pre("save", async function () {
    if (!this.isModified("password")) {
        return;
    }
    this.password = await bcrypt.hash(this.password, 12);
});
```
*(จาก `user.model.js`)*

**อธิบาย:**
- Arrow function: `() => {}` — ไม่มี `this` ของตัวเอง, ไม่มี `arguments`
- `function() {}` — มี `this` ของตัวเอง
- ทำไม pre-save hook ต้องใช้ `function()`: เพราะต้องใช้ `this.password` และ `this.isModified()` ซึ่งหมายถึง document ที่กำลัง save
- Controller ใช้ Arrow function ได้เพราะไม่ต้องใช้ `this`

### 7. `Module System (import/export)`

**Named export (ส่งออกหลายอันจากไฟล์เดียวกัน):**
```js
export const authUser = ...;
export const adminOnly = ...;
```
*(จาก `authUser.js`)*

**Named import (import ทีละอัน ใช้ชื่อตรงกัน):**
```js
import { authUser, adminOnly } from "../middleware/authUser.js";
```
*(จาก `user.routes.js`)*

**Default export:**
```js
export default myFunction;
```

**Import + rename:**
```js
import { router as productsRouter } from "./products.routes.js";
```
*(จาก `routes/index.js`)*

**อธิบาย:**
- `{ }` = named import (ต้องใช้ชื่อตรงกับที่ export)
- `as` = เปลี่ยนชื่อตอน import
- `from` = path ของไฟล์ (ต้องมี `.js` ต่อท้าย เพราะเป็น ESM)
- `"type": "module"` ใน package.json = ใช้ import/export แทน require()

### 8. `Nullish Coalescing (??)`

**ใช้ในโปรเจกต์นี้:**
```js
const totalRevenue = revenueResult[0]?.total ?? 0;
// revenueResult[0]?.total → ถ้าไม่มีผลลัพธ์ → undefined
// undefined ?? 0 → ใช้ 0 (fallback)
```
*(จาก `admin.controller.js` — `getAdminStats`)*

**อธิบาย:**
- `??` = ใช้ค่าแรกถ้ามันไม่เป็น null/undefined
- ต่างจาก `||` ตรงที่ `||` จะ fallback ด้วย falsy values (0, "", false)
- `0 ?? 10` = 0 (เพราะ 0 ไม่ใช่ null/undefined)
- `0 || 10` = 10 (เพราะ 0 เป็น falsy)
