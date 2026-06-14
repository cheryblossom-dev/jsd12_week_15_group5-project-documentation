# คู่มือ Backend Group 5 — ไฟล์ 3: User Module

> คู่มือนี้มีทั้งหมด 4 ส่วน — อ่านตามความต้องการได้เลย
> 
> **📖 วิธีการอ่านไฟล์นี้:**
> 
> | ส่วน | เนื้อหา | เหมาะกับ |
> |------|--------|---------|
> | **ส่วนที่ 1 — อธิบายโค้ด** (บรรทัดแรก → "API Reference") | อ่านโค้ดทีละบรรทัด + เหตุผล | มือใหม่ อ่านก่อน |
> | **ส่วนที่ 2 — API Reference** (เริ่มที่ "📋 API Reference") | ตัวอย่าง request/response, curl test | คนเริ่มคล่อง |
> | **ส่วนที่ 3 — Code Deep Dive** (เริ่มที่ "🔍 Code Deep Dive") | Input → Step-by-step → Output พร้อมข้อมูลจริง | คนอยากเข้าใจลึก |
> | **ส่วนที่ 4 — Function Flow Charts** (เริ่มที่ "🧭 Function Flow Charts") | ภาพรวม workflow + decision tree | คนอยากเห็นภาพ |

---

## `src/modules/user/address.model.js`

```js
import mongoose from "mongoose";
```
- import mongoose เพื่อใช้ Schema

```js
export const addressSchema = new mongoose.Schema({
```
- `export const` = export Schema ออกไปเพื่อให้ไฟล์อื่นนำไปใช้ฝังได้
- ไม่ได้สร้างเป็น Model (ไม่มี `mongoose.model()`) เพราะที่อยู่ไม่ได้เก็บ collection แยก
- แต่ฝังอยู่ใน User document โดยตรง (embedded document)

```js
  label: {
    type: String,
    required: true,
  },
```
- `label` = ชื่อเรียกที่อยู่นี้ เช่น "บ้าน", "ออฟฟิศ"
- `required: true` = บังคับใส่ ถ้าไม่ใส่ → ValidationError

```js
  recieveName: {
    type: String,
    required: true,
  },
```
- ชื่อผู้รับสินค้า (หมายเหตุ: "recieve" สะกดผิด ควรเป็น "receive" แต่ถ้าเปลี่ยนตอนนี้จะ break DB)

```js
  recieveAddress: {
    type: String,
    required: true,
  },
```
- ที่อยู่จัดส่งจริง เช่น "123/4 Sukhumvit Rd, Bangkok"

```js
  recieveTel: {
    type: String,
    required: true,
  },
```
- เบอร์โทรผู้รับ — เป็น String ไม่ใช่ Number เพราะเบอร์โทรมี 0 นำหน้าและขีด เช่น "081-111-1111"

```js
  isDefault: {
    type: Boolean,
    default: false,
  },
```
- ที่อยู่นี้เป็น default ไหม → ใช้ตอน checkout ถ้าไม่ได้ระบุ addressId
- `default: false` = ถ้าไม่ระบุ → ไม่ใช่ default

---

## `src/modules/user/user.model.js`

```js
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import { addressSchema } from "./address.model.js";
```
- `bcrypt` = library สำหรับ hash รหัสผ่าน
- `addressSchema` นำมาใช้ฝังใน userSchema

```js
const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
  },
```
- ชื่อ user ต้องมี แต่ไม่บังคับ unique (คนละคนชื่อเหมือนกันได้)

```js
  email: {
    type: String,
    required: true,
    unique: true,
  },
```
- `unique: true` = ห้ามซ้ำในระบบ — email ใช้เป็น identifier หลัก
- ถ้าซ้ำ → MongoDB throw error code 11000 → จับโดย error handler

```js
  password: {
    type: String,
    required: true,
    minlength: 8,
    select: false,
  },
```
- `minlength: 8` = รหัสผ่านต้องยาวอย่างน้อย 8 ตัวอักษร
- `select: false` = **สำคัญมาก** — ทุกครั้งที่ query User จาก DB จะไม่รวม password มาด้วย by default
- ป้องกันการ leak รหัสผ่าน (แม้จะเป็น hash ก็ตาม)
- ถ้าต้องการรหัสผ่าน (เช่นตอน login) ต้องเพิ่ม `.select("+password")` เองทุกครั้ง

```js
  tel: {
    type: String,
    required: true,
  },
```
- เบอร์โทร — String เพราะมี 0 นำหน้าและขีด

```js
  role: {
    type: String,
    enum: ["user", "admin"],
    default: "user",
  },
```
- `enum` = จำกัดค่าที่ใส่ได้ — มีแค่ "user" หรือ "admin" เท่านั้น
- `default: "user"` = สมัครใหม่จะเป็น user ธรรมดาเสมอ (ป้องกันการสร้าง admin โดยไม่ตั้งใจ)

```js
  address: [addressSchema],
```
- `[addressSchema]` = array ของ address document ฝังอยู่ใน user
- 1 user มีที่อยู่ได้หลายอัน
- ข้อมูลที่อยู่เก็บใน document เดียวกับ user ไม่ต้อง join collection อื่น

```js
}, { timestamps: true });
```
- `timestamps: true` = Mongoose จะสร้าง field `createdAt` และ `updatedAt` อัตโนมัติ
- ไม่ต้องเขียน field เหล่านี้เอง Mongoose จัดการให้

```js
userSchema.pre("save", async function () {
```
- `pre("save", ...)` = middleware ของ Mongoose ที่รันก่อนทุกครั้งที่ `.save()` ถูกเรียก
- `async function` — ต้องใช้ `function` ธรรมดา ไม่ใช่ arrow function `() =>` เพราะต้องใช้ `this`

```js
  if (!this.isModified("password")) {
    return;
  }
```
- `this` หมายถึง document ที่กำลังจะ save
- `this.isModified("password")` = ตรวจว่า password ถูกแก้ไขในรอบนี้ไหม
- ถ้า **ไม่ได้แก้** → return ออกเลย ไม่ต้อง hash ซ้ำ
- เหตุผล: ถ้าแก้ username แล้ว save → ไม่ควรไป hash password อีกรอบ (จะ hash ซ้อน hash)

```js
  try {
    this.password = await bcrypt.hash(this.password, 12);
  } catch (error) {
    throw error;
  }
```
- `bcrypt.hash(password, saltRounds)` = hash รหัสผ่าน
- `12` = salt rounds — ยิ่งสูงยิ่งปลอดภัยแต่ช้า (10-12 เป็นค่ามาตรฐาน)
- แทนที่ password ดิบด้วย hash ก่อน save ลง DB
- ถ้า hash ล้มเหลว → throw error ออกไป ไม่เก็บ password ดิบ

```js
export const User = mongoose.model("User", userSchema);
```
- สร้าง Model ชื่อ "User" จาก userSchema
- mongoose จะสร้าง collection ชื่อ "users" ใน DB อัตโนมัติ (พิมพ์เล็ก + เติม s)
- `User` ใช้ query DB เช่น `User.find()`, `User.findById()`, `User.create()`

---

## `src/modules/user/user.controller.js`

### ฟังก์ชันช่วย: `hidePassword`

```js
const hidePassword = (data) => {
    if (!data) return null;
```
- ถ้า data เป็น null/undefined → คืน null ทันที

```js
    if (Array.isArray(data)) {
        return data.map((eachUser) => hidePassword(eachUser));
    }
```
- ถ้าเป็น array → วนลบ password ทุกคน (recursive)
- เช่น `getUsers` คืน array → ต้องลบ password ทุกคน

```js
    let userObj =
        typeof data.toObject === "function" ? data.toObject() : { ...data };
    delete userObj.password;
    return userObj;
```
- `data.toObject()` = แปลง Mongoose document เป็น plain JS object (ลบ method ของ mongoose ออก)
- ถ้าไม่มี `toObject` (เป็น plain object อยู่แล้ว) → spread copy แทน
- `delete userObj.password` = ลบ field password ออกก่อนคืนไปให้ client
- หมายเหตุ: ฟังก์ชันนี้ซ้อนกับ `select: false` ใน Schema — ใช้ทั้งสองเพื่อความปลอดภัยซ้อน

---

### `getUsers` — Admin ดู user ทั้งหมด

```js
export const getUsers = async (req, res, next) => {
    try {
        const allUsers = await User.find();
        return res.status(200).json({ success: true, data: allUsers });
    } catch (error) {
        next(error);
    }
};
```
- `User.find()` = ดึง user ทั้งหมด (password ถูก exclude อยู่แล้วจาก `select: false`)
- `next(error)` = ส่ง error ไปให้ error handler middleware จัดการ (ไม่ต้อง handle เอง)
- หมายเหตุ: ควรเพิ่ม `.select("-password")` ให้ชัดเจน แม้ schema มี `select: false` แล้วก็ตาม

---

### `getUser` — Admin ดู user คนเดียว

```js
export const getUser = async (req, res, next) => {
    try {
        const { id } = req.params;
```
- `req.params` = URL parameters เช่น `/api/users/64abc123` → `id = "64abc123"`

```js
        const foundUser = await User.findById(id);
        if (!foundUser) {
            return res
                .status(404)
                .json({ success: false, message: `User id ${id} not found!` });
        }
        return res.status(200).json({ success: true, data: foundUser });
    } catch (error) {
        next(error);
    }
};
```
- `findById(id)` = ค้นหาด้วย MongoDB `_id`
- ถ้าไม่เจอ → ตอบ 404 (Not Found)
- ถ้าเจอ → ตอบ 200 พร้อมข้อมูล

---

### `createUser` — สมัครสมาชิก

```js
export const createUser = async (req, res, next) => {
    const { username, email, password, tel, role, address } = req.body || {};
```
- `req.body` = ข้อมูลที่ frontend ส่งมา (เพราะติดตั้ง `express.json()` ไว้แล้ว)
- `|| {}` = กันกรณี `req.body` เป็น undefined → destructure จาก `{}` แทน ไม่ crash

```js
    if (!username || !email || !password || !address) {
        return res.status(400).json({
            success: false,
            message: "User name, email, password, and all address fields are required",
        });
    }
```
- validate เบื้องต้นก่อน query DB
- `!username` = true ถ้า username เป็น undefined, null, "", 0, false
- สังเกต: ไม่ได้ validate `tel` → ช่องโหว่ที่ควรแก้

```js
    try {
        const emailCheck = await User.findOne({ email });
        if (emailCheck) {
            return res.status(400).json({
                success: false,
                message: `Email is already registered!`,
            });
        }
```
- `findOne({ email })` = หา user ที่มี email นี้
- `{ email }` เป็น shorthand ของ `{ email: email }`
- ตรวจ email ซ้ำก่อน create เพื่อ error message ที่ชัดเจน
- ถ้าไม่ตรวจ MongoDB ก็จะ throw error 11000 เอง แต่ message จะน่าสับสนกว่า

```js
        const newUser = await User.create({
            username, email, password, tel, role, address,
        });
```
- `User.create()` = สร้าง document ใหม่ใน MongoDB
- password จะถูก hash อัตโนมัติโดย pre-save hook ก่อน save ลง DB

```js
        return res
            .status(201)
            .json({ success: true, data: hidePassword(newUser) });
    } catch (error) {
        next(error);
    }
};
```
- 201 = Created (สร้างสำเร็จ)
- `hidePassword(newUser)` ลบ field password ก่อนคืน

---

### `userLogin` — ล็อกอิน

```js
export const userLogin = async (req, res, next) => {
    const { email, password } = req.body || {};

    if (!email || !password) {
        return res.status(400).json({
            success: false,
            message: `Email and Password is required!`,
        });
    }
```
- validate ก่อนเสมอ

```js
    try {
        const foundUser = await User.findOne({ email }).select("+password");
```
- `.select("+password")` = เพิ่ม password กลับมา (เพราะ schema มี `select: false`)
- `+` หมายถึง "เพิ่ม field นี้กลับมาแม้ถูก exclude")
- จำเป็นเพราะต้องนำ password ที่ user ส่งมา เทียบกับ hash ใน DB

```js
        if (!foundUser) {
            return res.status(401).json({
                success: false,
                message: `Email '${email}' not found!`,
            });
        }
```
- 401 = Unauthorized
- หมายเหตุ: security best practice บางที่แนะนำให้ใช้ message รวมว่า "email หรือ password ผิด" เพื่อไม่เปิดเผยว่า email นั้น exist อยู่ในระบบหรือเปล่า

```js
        const isPasswordMatch = await bcrypt.compare(
            password,
            foundUser.password,
        );
        if (!isPasswordMatch) {
            return res
                .status(401)
                .json({ success: false, message: `Wrong password!` });
        }
```
- `bcrypt.compare(plaintext, hash)` = เทียบ password ที่ user ส่งมากับ hash ใน DB
- bcrypt ใช้ algorithm พิเศษที่ทำให้ compare ได้แม้ไม่รู้ค่า hash จริง
- ไม่สามารถ "ถอด" hash กลับเป็น password ได้ — ต้องเทียบเสมอ

```js
        const token = jwt.sign(
            { userId: foundUser._id, role: foundUser.role },
            process.env.JWT_SECRET,
            { expiresIn: "1h" },
        );
```
- `jwt.sign()` = สร้าง JWT token
- parameter 1: payload — ข้อมูลที่จะ encode ใน token (`userId` และ `role`)
- parameter 2: secret key — ใช้ sign token ให้ verify ได้ทีหลัง
- parameter 3: options — `expiresIn: "1h"` token หมดอายุใน 1 ชั่วโมง
- ไม่ใส่ข้อมูลที่ sensitive เช่น password หรือ email ใน payload

```js
        const isProd = process.env.NODE_ENV === "production";

        res.cookie("accessToken", token, {
            httpOnly: true,
            secure: isProd,
            sameSite: isProd ? "none" : "lax",
            path: "/",
            maxAge: 60 * 60 * 1000,
        });
```
- `res.cookie()` = ส่ง cookie ไปพร้อม response
- `httpOnly: true` = JavaScript ฝั่ง client อ่าน cookie นี้ไม่ได้ → ป้องกัน XSS ขโมย token
- `secure: isProd` = ส่ง cookie ผ่าน HTTPS เท่านั้น (ตอน production)
- ตอน dev local ใช้ HTTP → ต้องปิด secure ไม่งั้น cookie จะไม่ถูกส่ง
- `sameSite: "none"` (production) = อนุญาตให้ส่ง cookie ข้าม domain ได้ (จำเป็นเพราะ frontend/backend อยู่ต่าง domain)
- `sameSite: "lax"` (dev) = ส่งได้เฉพาะ same-site หรือ top-level navigation
- `path: "/"` = cookie ใช้ได้กับทุก path
- `maxAge: 60 * 60 * 1000` = cookie หมดอายุใน 1 ชั่วโมง (ms) — ตรงกับ token expiry

```js
        return res.status(200).json({
            success: true,
            message: "Login success.",
            data: {
                _id: foundUser._id,
                username: foundUser.username,
                email: foundUser.email,
                tel: foundUser.tel,
                role: foundUser.role,
            },
        });
```
- คืนข้อมูล user ที่จำเป็นให้ frontend เก็บไว้ใช้ (แสดงชื่อ, เช็ค role ฯลฯ)
- ไม่คืน password แม้เป็น hash
- ส่ง token ผ่าน cookie ไปแล้ว ไม่ต้องคืนใน body

---

### `authenUser` — ตรวจ token และดึงข้อมูล profile

```js
export const authenUser = async (req, res, next) => {
    try {
        const userId = req.user?.userId;
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized: invalid or missing token structure!",
            });
        }
```
- `req.user` ถูก set โดย `authUser` middleware ก่อนหน้า
- `?.` ป้องกัน crash ถ้า `req.user` เป็น undefined

```js
        const user = await User.findById(userId);
        if (!user) {
            return res
                .status(401)
                .json({ success: false, message: "User not found!" });
        }
```
- ดึงข้อมูล user จาก DB ด้วย userId ที่อยู่ใน token
- ทำไมต้อง query DB อีกรอบทั้งที่ token มีข้อมูลอยู่แล้ว?
  - เพราะข้อมูลใน token อาจ outdated (เช่น user ถูกลบไปแล้ว แต่ token ยังไม่หมดอายุ)
  - การ query DB ทำให้มั่นใจว่า user ยังมีอยู่จริง

```js
        return res.status(200).json({
            success: true,
            message: "Authentication successful.",
            data: { _id: user._id, username: user.username, email: user.email, tel: user.tel, role: user.role },
        });
```
- คืนข้อมูล user ล่าสุดจาก DB (ไม่ใช่จาก token ที่อาจเก่า)

---

### `updateMyProfile` — แก้ข้อมูลตัวเอง

```js
export const updateMyProfile = async (req, res, next) => {
    const { username, tel } = req.body || {};
    try {
        const userId = req.user?.userId;
        const foundUser = await User.findById(userId);
        if (!foundUser) {
            return res.status(404).json({ success: false, message: "User not found!" });
        }
        if (username !== undefined) foundUser.username = username;
        if (tel !== undefined) foundUser.tel = tel;
```
- `!== undefined` ตรวจแบบนี้แทน `if (username)` เพราะถ้า username เป็น string ว่าง `""` → `if (username)` จะ false แต่ `!== undefined` จะ true
- ทำให้แก้เป็น string ว่างได้ (แม้จะไม่ค่อย ideal)

```js
        const savedUser = await foundUser.save();
```
- `.save()` จะ trigger pre-save hook → แต่เพราะ password ไม่ได้ถูกแก้ → hook จะ return เลย ไม่ hash

```js
        return res.status(200).json({
            success: true,
            message: "Profile updated successfully!",
            data: { _id: savedUser._id, username: savedUser.username, email: savedUser.email, tel: savedUser.tel, role: savedUser.role },
        });
```
- คืนเฉพาะ field ที่ต้องการ ไม่คืน password หรือ address

---

### `changeMyPassword` — เปลี่ยนรหัสผ่าน

```js
export const changeMyPassword = async (req, res, next) => {
    const { currentPassword, newPassword } = req.body || {};
    if (!currentPassword || !newPassword) {
        return res.status(400).json({
            success: false,
            message: "Current password and new password are required!",
        });
    }
```

```js
    try {
        const userId = req.user?.userId;
        const foundUser = await User.findById(userId).select("+password");
```
- `.select("+password")` = ต้องดึง password มาเพื่อเทียบกับ currentPassword

```js
        const isMatch = await bcrypt.compare(currentPassword, foundUser.password);
        if (!isMatch) {
            return res.status(400).json({ success: false, message: "รหัสผ่านปัจจุบันไม่ถูกต้อง" });
        }
```
- ตรวจ password เดิมก่อนเสมอ — ป้องกันคนอื่นแอบเปลี่ยน password ถ้าลืมล็อกหน้าจอ

```js
        foundUser.password = newPassword;
        await foundUser.save();
```
- ตั้ง password เป็นค่าใหม่ (plain text)
- `.save()` จะ trigger pre-save hook → เจอว่า password เปลี่ยน → hash ให้อัตโนมัติ

```js
        return res.status(200).json({ success: true, message: "เปลี่ยนรหัสผ่านสำเร็จ" });
```

---

### `userLogout` — ออกจากระบบ

```js
export const userLogout = (req, res) => {
    const isProd = process.env.NODE_ENV === "production";

    res.clearCookie("accessToken", {
        httpOnly: true,
        secure: true,
        sameSite: "none",
        path: "/",
    });
    return res
        .status(200)
        .json({ success: true, message: "Logged out successfully." });
};
```
- `res.clearCookie()` = ลบ cookie `accessToken` ออก
- options ต้องตรงกับตอน set cookie เป๊ะ ๆ ไม่งั้นลบไม่ได้
- หมายเหตุ: ใช้ `secure: true` เสมอแม้จะ dev → อาจทำให้ logout ไม่ได้ตอน dev local (ควรใช้ `isProd` เหมือนตอน set)

---

### `getUserAddresses` — ดูที่อยู่ทั้งหมด

```js
export const getUserAddresses = async (req, res, next) => {
    try {
        const userId = req.user?.userId;

        if (!userId) {
            return res
                .status(400)
                .json({ success: false, message: "No user identified token!" });
        }

        const foundUser = await User.findById(userId);
        if (!foundUser) {
            return res
                .status(404)
                .json({ success: false, message: "User account not found!" });
        }

        return res.status(200).json({
            success: true,
            count: foundUser.address.length,
            data: foundUser.address,
        });
```
- `count: foundUser.address.length` = บอก frontend ว่ามีกี่ที่อยู่ ช่วย pagination

---

### `addUserAddress` — เพิ่มที่อยู่ใหม่

```js
export const addUserAddress = async (req, res, next) => {
    const { label, recieveName, recieveAddress, recieveTel, isDefault } =
        req.body || {};

    if (!label || !recieveName || !recieveAddress || !recieveTel) {
        return res.status(400).json({ ... });
    }
```

```js
        if (isDefault === true) {
            foundUser.address.forEach((address) => {
                address.isDefault = false;
            });
        }
```
- ถ้าที่อยู่ใหม่จะเป็น default → ล้าง `isDefault` ที่อยู่เก่าทุกอันก่อน
- ทำให้มี default แค่อันเดียวเสมอ

```js
        foundUser.address.push({
            label, recieveName, recieveAddress, recieveTel,
            isDefault: isDefault !== undefined ? isDefault : false,
        });

        await foundUser.save();
```
- `.push()` เพิ่ม address เข้าไปใน array
- `.save()` บันทึก user document ทั้งหมด (รวม address ที่เพิ่งเพิ่ม)

---

### `updateUserAddress` — แก้ที่อยู่

```js
    if (Object.keys(req.body || {}).length === 0) {
        return res.status(400).json({
            success: false,
            message: "At least one field is required to update!",
            debug: {
                body: req.body,
                contentType: req.headers["content-type"],
            },
        });
    }
```
- ตรวจว่าส่ง body มาไหม — ถ้าไม่ส่งอะไรมาเลยไม่ต้อง query DB
- `debug` field ช่วย troubleshoot ว่า content-type ถูกหรือเปล่า (ควรเป็น `application/json`)

```js
        const targetAddress = foundUser.address.id(addressId);
```
- `.id(addressId)` = Mongoose method พิเศษสำหรับหา subdocument ด้วย `_id`
- ง่ายกว่า `.find()` เพราะ handle type conversion ให้เอง

```js
        if (isDefault === true) {
            foundUser.address.forEach((address) => {
                address.isDefault = false;
            });
        }
```
- logic เดียวกับ addUserAddress — ล้าง default เก่าก่อน

---

### `deleteUserAddress` — ลบที่อยู่

```js
        foundUser.address.pull(addressId);
```
- `.pull()` = Mongoose method สำหรับลบ subdocument ออกจาก array ด้วย `_id`
- ง่ายกว่า `.filter()` และ handle MongoDB ObjectId ได้ถูกต้อง

```js
        await foundUser.save();
        return res.status(200).json({
            success: true,
            message: `Address ${addressLabel} deleted successfully`,
        });
```
- บันทึกและตอบผลลัพธ์

### 📋 API Reference — User Module

#### สมัครสมาชิก
```
POST /api/users
```
**Request body:**
```json
{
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
}
```
**Response (201):**
```json
{
  "success": true,
  "data": {
    "_id": "64abc123...",
    "username": "somchai",
    "email": "somchai@example.com",
    "tel": "081-111-1111",
    "role": "user",
    "address": [ ... ]
  }
}
```
**Error (400) — email ซ้ำ:**
```json
{
  "success": false,
  "message": "Email is already registered!"
}
```
**Error (400) — ลืมส่งข้อมูลที่จำเป็น:**
```json
{
  "success": false,
  "message": "User name, email, password, and all address fields are required"
}
```

#### ล็อกอิน
```
POST /api/users/login
```
**Request body:**
```json
{
  "email": "somchai@example.com",
  "password": "mypassword123"
}
```
**Response (200):**
```json
{
  "success": true,
  "message": "Login success.",
  "data": {
    "_id": "64abc123...",
    "username": "somchai",
    "email": "somchai@example.com",
    "tel": "081-111-1111",
    "role": "user"
  }
}
```
จะได้รับ `accessToken` ใน cookie โดยอัตโนมัติ (httpOnly, ไม่เห็นจาก JavaScript)

#### ดูข้อมูลตัวเอง (ต้องล็อกอิน)
```
GET /api/users/profile
```
ต้องส่ง cookie `accessToken` มาด้วย (จากตอนล็อกอิน)

**Response (200):**
```json
{
  "success": true,
  "message": "Authentication successful.",
  "data": {
    "_id": "64abc123...",
    "username": "somchai",
    "email": "somchai@example.com",
    "tel": "081-111-1111",
    "role": "user"
  }
}
```

#### ออกจากระบบ
```
POST /api/users/logout
```
**Response (200):**
```json
{
  "success": true,
  "message": "Logged out successfully."
}
```

### 🔄 Sequence Diagram — Login Flow

```
Frontend                          Backend                           MongoDB
   │                                 │                                │
   │  POST /api/users/login          │                                │
   │  { email, password }            │                                │
   │────────────────────────────────>│                                │
   │                                 │                                │
   │                                 │  findOne({ email })            │
   │                                 │  .select("+password")          │
   │                                 │───────────────────────────────>│
   │                                 │  <───── user document ─────────│
   │                                 │                                │
   │                                 │  bcrypt.compare(password, hash)│
   │                                 │  ────────────┐                 │
   │                                 │              │ match?         │
   │                                 │  <───────────┘                 │
   │                                 │                                │
   │                                 │  jwt.sign({ userId, role })    │
   │                                 │  ────────────┐                 │
   │                                 │              │ create token   │
   │                                 │  <───────────┘                 │
   │                                 │                                │
   │  <──── 200 + cookie ────────────│                                │
   │  (accessToken ใน Set-Cookie)    │                                │
   │                                 │                                │
```

### 🧪 ทดสอบด้วย curl

```bash
# 1. สมัครสมาชิก
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "password": "password123",
    "tel": "080-000-0000",
    "address": [{"label": "บ้าน", "recieveName": "ทดสอบ", "recieveAddress": "123 ถนนสุขุมวิท", "recieveTel": "080-000-0000", "isDefault": true}]
  }'

# 2. ล็อกอิน (บันทึก cookie)
curl -X POST http://localhost:3000/api/users/login \
  -H "Content-Type: application/json" \
  -c cookies.txt \
  -d '{"email": "test@example.com", "password": "password123"}'

# 3. ดู profile (ใช้ cookie)
curl http://localhost:3000/api/users/profile -b cookies.txt

# 4. แก้ไขprofile
curl -X PUT http://localhost:3000/api/users/me \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{"username": "newusername"}'

# 5. เปลี่ยนรหัสผ่าน
curl -X PUT http://localhost:3000/api/users/me/password \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{"currentPassword": "password123", "newPassword": "newpass456"}'

# 6. ออกจากระบบ
curl -X POST http://localhost:3000/api/users/logout -b cookies.txt
```

---

## 🧭 Function Flow Charts — ภาพรวม workflow ทั้ง module

> แผนภาพการทำงานของแต่ละฟังก์ชัน — เห็นภาพรวมก่อนอ่าน detail

---

### getUsers — GET /api/users (admin only)

```
FLOW CHART:

  START: GET /api/users (authUser → adminOnly)
    │
    ▼
  [Admin request เข้ามา]
    │
    ▼
  try:
    │
    ▼
  User.find()  ─── ดึง user ทั้งหมดจาก MongoDB
    │
    ▼
  return 200 + { success: true, data: allUsers }
    │
    ▼
  catch(error):
    │
    ▼
  next(error)  ─── ส่ง error ไป errorHandler
    │
    ▼
  END

DECISION TREE:

  Request → authUser
    ├── token ไม่มี/หมดอายุ → 401
    └── token valid → adminOnly
         ├── role != "admin" → 403
         └── role == "admin" → getUsers controller
              ├── success → 200 + user list
              └── error → next(error) → errorHandler
```

---

### getUser — GET /api/users/:id (admin only)

```
FLOW CHART:

  START: GET /api/users/:id (authUser → adminOnly)
    │
    ▼
  [Admin request พร้อม id param]
    │
    ▼
  try:
    │
    ▼
  User.findById(id)  ─── ค้นหา user จาก MongoDB
    │
    ▼
  ┌── foundUser? ──┐
  │                │
  ▼                ▼
 null             พบ user
  │                │
  ▼                ▼
 return 404      return 200
 + message       + { success, data }
  │                │
  ▼                ▼
 catch(error):
  │
  ▼
 next(error) → errorHandler
  │
  ▼
 END

DECISION TREE:

  Request → authUser
    ├── token ไม่มี/หมดอายุ → 401
    └── token valid → adminOnly
         ├── role != "admin" → 403
         └── role == "admin" → getUser controller
              ├── User.findById(id)
              │    ├── not found → 404
              │    └── found → 200 + data
              └── error → next(error)
```

---

### createUser — POST /api/users

```
FLOW CHART:

  START: POST /api/users (no auth)
    │
    ▼
  [รับ body: username, email, password, tel, address]
    │
    ▼
  ┌── validate ──────────────────┐
  │  เช็ค: !username || !email   │
  │  || !password || !address    │
  └──────────┬───────────────────┘
             │
     ┌───────┴───────┐
     ▼               ▼
  มีครบทุก field   field ขาด
     │               │
     ▼               ▼
  try:             return 400
     │
     ▼
  User.findOne({email})  ─── ตรวจ email ซ้ำ
     │
  ┌──┴──┐
  ▼     ▼
 ซ้ำ   ไม่ซ้ำ
  │     │
  ▼     ▼
 400   User.create({ username, email, password, tel, role, address })
        │
        ▼
      pre-save hook: bcrypt.hash(password)
        │
        ▼
      hidePassword(newUser)
        │
        ▼
      return 201 + { success: true, data }
        │
        ▼
      catch(error) → next(error)

DECISION TREE:

  POST /api/users (no auth)
    │
    ├── validate body
    │    ├── missing required field → 400
    │    └── all fields present →
    │         ├── try:
    │         │    ├── email ซ้ำ → 400
    │         │    └── email ไม่ซ้ำ → User.create()
    │         │         ├── success → 201
    │         │         └── error → next(error)
    │         └── catch → next(error)
```

---

### updateUser — PUT /api/users/:id (admin only)

```
FLOW CHART:

  START: PUT /api/users/:id (authUser → adminOnly)
    │
    ▼
  [Admin request — id param + body fields to update]
    │
    ▼
  try:
    │
    ▼
  User.findById(id)  ─── ค้นหา user
    │
  ┌── foundUser? ──┐
  │                │
  ▼                ▼
 null             พบ user
  │                │
  ▼                │
 return 404       │
  │               │
  ▼               ▼
              อัปเดต field ที่ส่งมา
              (username, email, tel, role, address)
                │
                ▼
              foundUser.save()
                │
                ▼
              pre-save hook:
              ถ้ามี password → bcrypt.hash
                │
                ▼
              hidePassword(savedUser)
                │
                ▼
              return 200 + { success, data }
                │
                ▼
              catch(error) → next(error)

DECISION TREE:

  Request → authUser
    ├── token ไม่มี/หมดอายุ → 401
    └── token valid → adminOnly
         ├── role != "admin" → 403
         └── role == "admin" → updateUser
              ├── findById
              │    ├── not found → 404
              │    └── found → update fields
              │         ├── success → 200
              │         └── error → next(error)
```

---

### deleteUser — DELETE /api/users/:id (admin only)

```
FLOW CHART:

  START: DELETE /api/users/:id (authUser → adminOnly)
    │
    ▼
  [Admin request — id param]
    │
    ▼
  try:
    │
    ▼
  User.findByIdAndDelete(id)  ─── ลบ user จาก MongoDB
    │
  ┌── deletedUser? ──┐
  │                  │
  ▼                  ▼
 null               ลบสำเร็จ
  │                  │
  ▼                  ▼
 return 404         return 200
 + message          + { success: true,
                        message: `User id ${id}-${username} success deleted` }
  │                  │
  ▼                  ▼
 catch(error) → next(error)

DECISION TREE:

  Request → authUser
    ├── token ไม่มี/หมดอายุ → 401
    └── token valid → adminOnly
         ├── role != "admin" → 403
         └── role == "admin" → deleteUser
              ├── findByIdAndDelete
              │    ├── not found → 404
              │    └── deleted → 200
              └── error → next(error)
```

---

### userLogin — POST /api/users/login

```
FLOW CHART:

  START: POST /api/users/login (no auth)
    │
    ▼
  [รับ body: email, password]
    │
    ▼
  validate: !email || !password
    │
  ┌─────┴─────┐
  ▼           ▼
 มีครบ      field ขาด
  │           │
  ▼           ▼
 try:       return 400
  │
  ▼
 User.findOne({ email }).select("+password")
    │
  ┌── foundUser? ──┐
  │                │
  ▼                ▼
 null             พบ user
  │                │
  ▼                ▼
 return 401      bcrypt.compare(password, hash)
 "ไม่พบ email"     │
                  ┌──┴──┐
                  ▼     ▼
               ไม่ตรง  ตรง
                  │     │
                  ▼     ▼
               return  jwt.sign({ userId, role },
                401     process.env.JWT_SECRET,
                "ผิด"    { expiresIn: "1h" })
                         │
                         ▼
                       res.cookie("accessToken", token, {
                         httpOnly, secure, sameSite, maxAge
                       })
                         │
                         ▼
                       return 200 + { success, message, data }
                         │
                         ▼
                       catch(error) → next(error)

DECISION TREE:

  POST /api/users/login
    │
    ├── validate body
    │    ├── missing email/password → 400
    │    └── both present →
    │         ├── try:
    │         │    ├── findOne (with +password)
    │         │    │    ├── not found → 401
    │         │    │    └── found → bcrypt.compare
    │         │    │         ├── password ไม่ตรง → 401
    │         │    │         └── password ตรง → jwt.sign → set cookie → 200
    │         │    └── error → next(error)
    │         └── catch → next(error)
```

---

### authenUser — GET /api/users/profile

```
FLOW CHART:

  START: GET /api/users/profile (authUser)
    │
    ▼
  [authUser middleware ตรวจ token → set req.user]
    │
    ▼
  try:
    │
    ▼
  เช็ค req.user?.userId
    │
  ┌───┴───┐
  ▼       ▼
 null    มี userId
  │       │
  ▼       ▼
 401     User.findById(userId)
         │
       ┌──┴──┐
       ▼     ▼
      null  พบ user
       │     │
       ▼     ▼
      401   return 200
            + { success, message, data }
       │     │
       ▼     ▼
       catch(error) → next(error)

DECISION TREE:

  GET /api/users/profile (authUser)
    │
    ├── token ไม่มี/หมดอายุ → 401 (จาก middleware)
    └── token valid → req.user set
         ├── req.user?.userId == null → 401
         └── userId exists → findById
              ├── user not found → 401
              └── user found → 200 + data
```

---

### updateMyProfile — PUT /api/users/me

```
FLOW CHART:

  START: PUT /api/users/me (authUser)
    │
    ▼
  [รับ body: username, tel]
    │
    ▼
  try:
    │
    ▼
  const userId = req.user?.userId
    │
    ▼
  User.findById(userId)
    │
  ┌── foundUser? ──┐
  │                │
  ▼                ▼
 null             พบ user
  │                │
  ▼                │
 404 +            │
 "User not        │
  found!"         │
                  ▼
              if (username !== undefined)
                foundUser.username = username
              if (tel !== undefined)
                foundUser.tel = tel
                  │
                  ▼
              foundUser.save()
                  │
                  ▼
              return 200 + { success, message, data }
                  │
                  ▼
              catch(error) → next(error)

DECISION TREE:

  PUT /api/users/me (authUser)
    ├── token ไม่มี/หมดอายุ → 401 (middleware)
    └── token valid → req.user set
         ├── findById
         │    ├── not found → 404
         │    └── found →
         │         ├── update username/tel ถ้ามี
         │         ├── save → 200
         │         └── error → next(error)
```

---

### changeMyPassword — PUT /api/users/me/password

```
FLOW CHART:

  START: PUT /api/users/me/password (authUser)
    │
    ▼
  [รับ body: currentPassword, newPassword]
    │
    ▼
  validate: !currentPassword || !newPassword
    │
  ┌──────┴──────┐
  ▼             ▼
 มีครบ        field ขาด
  │             │
  ▼             ▼
 try:         return 400
  │
  ▼
 userId = req.user?.userId
  │
  ▼
 User.findById(userId).select("+password")
    │
  ┌── foundUser? ──┐
  │                │
  ▼                ▼
 null             พบ user
  │                │
  ▼                ▼
 404             bcrypt.compare(currentPassword, foundUser.password)
                  │
                ┌──┴──┐
                ▼     ▼
             ไม่ตรง  ตรง
                │     │
                ▼     ▼
              400    foundUser.password = newPassword
              "รหัส   foundUser.save()
              ผ่าน     │
              ปัจจุบัน │ pre-save hook:
              ไม่     │ bcrypt.hash(newPassword)
              ถูกต้อง" │
                      ▼
                    200 + { success, message }
                      │
                      ▼
                    catch(error) → next(error)

DECISION TREE:

  PUT /api/users/me/password (authUser)
    ├── token ไม่มี/หมดอายุ → 401 (middleware)
    └── token valid →
         ├── validate body
         │    ├── missing field → 400
         │    └── both present → try
         │         ├── findById.select("+password")
         │         │    ├── not found → 404
         │         │    └── found → bcrypt.compare
         │         │         ├── wrong currentPassword → 400
         │         │         └── correct → set new password → save → hash → 200
         │         └── error → next(error)
```

---

### userLogout — POST /api/users/logout

```
FLOW CHART:

  START: POST /api/users/logout (no auth)
    │
    ▼
  isProd = NODE_ENV === "production"
    │
    ▼
  res.clearCookie("accessToken", {
    httpOnly: true,
    secure: true,
    sameSite: "none",
    path: "/",
  })
    │
    ▼
  return 200 + { success: true, message: "Logged out successfully." }
    │
    ▼
  END

DECISION TREE:

  POST /api/users/logout (no auth — เรียกได้ทุกกรณี)
    │
    ├── clearCookie สำเร็จ → 200
    └── clearCookie ไม่สำเร็จ → 200 (ไม่ throw error, ไม่มี try/catch)
```

---

### getUserAddresses — GET /api/users/me/addresses

```
FLOW CHART:

  START: GET /api/users/me/addresses (authUser)
    │
    ▼
  try:
    │
    ▼
  userId = req.user?.userId
    │
  ┌── userId? ──┐
  │             │
  ▼             ▼
 null          มี userId
  │             │
  ▼             ▼
 400 +         User.findById(userId)
 "No user       │
  identified" ┌──┴──┐
             ▼     ▼
            null  พบ user
             │     │
             ▼     │
           404 +  │
           "User  │
           account│
           not    │
           found!"│
                  ▼
              return 200 + {
                success: true,
                count: foundUser.address.length,
                data: foundUser.address
              }
                  │
                  ▼
              catch(error) → next(error)

DECISION TREE:

  GET /api/users/me/addresses (authUser)
    ├── token ไม่มี/หมดอายุ → 401
    └── token valid →
         ├── userId missing from token → 400
         └── userId exists → findById
              ├── user not found → 404
              └── user found → 200 + address list
```

---

### addUserAddress — POST /api/users/me/addresses

```
FLOW CHART:

  START: POST /api/users/me/addresses (authUser)
    │
    ▼
  [รับ body: label, recieveName, recieveAddress, recieveTel, isDefault?]
    │
    ▼
  validate: !label || !recieveName || !recieveAddress || !recieveTel
    │
  ┌──────┴──────┐
  ▼             ▼
 มีครบ        field ขาด
  │             │
  ▼             ▼
 try:         return 400
  │
  ▼
 userId = req.user?.userId
  │
  ▼
 User.findById(userId)
    │
  ┌── foundUser? ──┐
  │                │
  ▼                ▼
 null             พบ user
  │                │
  ▼                │
 404 + "User      │
 account not      │
 found!"          │
                  ▼
              if (isDefault === true):
                foundUser.address.forEach(a => a.isDefault = false)
                  │
                  ▼
              foundUser.address.push({ label, recieveName,
                recieveAddress, recieveTel,
                isDefault: isDefault ?? false })
                  │
                  ▼
              foundUser.save()
                  │
                  ▼
              return 201 + { success, data: foundUser.address }
                  │
                  ▼
              catch(error) → next(error)

DECISION TREE:

  POST /api/users/me/addresses (authUser)
    ├── token ไม่มี/หมดอายุ → 401
    └── token valid →
         ├── validate body
         │    ├── missing required field → 400
         │    └── all required fields present →
         │         ├── findById
         │         │    ├── not found → 404
         │         │    └── found →
         │         │         ├── if isDefault→true → clear others' default
         │         │         ├── push new address
         │         │         ├── save → 201
         │         │         └── error → next(error)
```

---

### updateUserAddress — PUT /api/users/me/addresses/:addressId

```
FLOW CHART:

  START: PUT /api/users/me/addresses/:addressId (authUser)
    │
    ▼
  [รับ body fields + addressId param]
    │
    ▼
  Object.keys(req.body).length === 0?
    │
  ┌────┴────┐
  ▼         ▼
 body     มี body
 ว่าง       │
  │         ▼
  ▼       try:
 400       │
 "ต้องมี   ▼
 อย่างน้อย userId = req.user?.userId
 1 field"  │
           ▼
         User.findById(userId)
           │
         ┌── foundUser? ──┐
         │                │
         ▼                ▼
        null             พบ user
         │                │
         ▼                │
        404              │
                        ▼
                    targetAddress = foundUser.address.id(addressId)
                        │
                      ┌── targetAddress? ──┐
                      │                    │
                      ▼                    ▼
                     null                 พบ address
                      │                    │
                      ▼                    │
                     404                   │
                      +                    ▼
                     "ไม่พบ            if (isDefault === true):
                      address"            foundUser.address.forEach(
                                           a => a.isDefault = false
                                          )
                                           │
                                           ▼
                                       อัปเดต field ที่ส่งมา
                                       (label, recieveName, ฯลฯ)
                                           │
                                           ▼
                                       foundUser.save()
                                           │
                                           ▼
                                       return 200 + { success, data }
                                           │
                                           ▼
                                       catch(error) → next(error)

DECISION TREE:

  PUT /api/users/me/addresses/:addressId (authUser)
    ├── token ไม่มี/หมดอายุ → 401
    └── token valid →
         ├── body empty → 400
         └── body has fields →
              ├── findById
              │    ├── user not found → 404
              │    └── user found →
              │         ├── address.id(addressId)
              │         │    ├── not found → 404
              │         │    └── found →
              │         │         ├── if isDefault→true → clear others
              │         │         ├── update fields
              │         │         ├── save → 200
              │         │         └── error → next(error)
```

---

### deleteUserAddress — DELETE /api/users/me/addresses/:addressId

```
FLOW CHART:

  START: DELETE /api/users/me/addresses/:addressId (authUser)
    │
    ▼
  try:
    │
    ▼
  userId = req.user?.userId
    │
    ▼
  User.findById(userId)
    │
  ┌── foundUser? ──┐
  │                │
  ▼                ▼
 null             พบ user
  │                │
  ▼                │
 404              │
                  ▼
              targetAddress = foundUser.address.id(addressId)
                  │
                ┌── targetAddress? ──┐
                │                    │
                ▼                    ▼
               null                 พบ address
                │                    │
                ▼                    │
               404                   │
               +                    ▼
              "ไม่พบ             addressLabel = targetAddress.label
               address"           │
                                  ▼
                              foundUser.address.pull(addressId)
                                  │
                                  ▼
                              foundUser.save()
                                  │
                                  ▼
                              return 200 + { success, message:
                                "Address {label} deleted" }
                                  │
                                  ▼
                              catch(error) → next(error)

DECISION TREE:

  DELETE /api/users/me/addresses/:addressId (authUser)
    ├── token ไม่มี/หมดอายุ → 401
    └── token valid →
         ├── findById
         │    ├── user not found → 404
         │    └── user found →
         │         ├── address.id(addressId)
         │         │    ├── not found → 404
         │         │    └── found → pull from array → save → 200
         │         └── error → next(error)
```
