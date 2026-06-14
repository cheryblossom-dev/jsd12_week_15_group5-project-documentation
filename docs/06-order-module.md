# ไฟล์ที่ 6 — Order Module (คู่มืออธิบายทุกบรรทัด)

> **📖 วิธีการอ่านไฟล์นี้:**
> 
> | ส่วน | เนื้อหา | เหมาะกับ |
> |------|--------|---------|
> | **ส่วนที่ 1 — State Machine + Model** | ภาพรวม Order + สถานะออเดอร์ | มือใหม่ อ่านก่อน |
> | **ส่วนที่ 2 — อธิบายโค้ด controller** | อ่านโค้ดทีละบรรทัด + เหตุผล | มือใหม่ |
> | **ส่วนที่ 3 — API Reference** | ตัวอย่าง request/response, curl test | คนเริ่มคล่อง |
> | **ส่วนที่ 4 — Code Deep Dive** | Input → Step-by-step → Output | คนอยากเข้าใจลึก |
> | **ส่วนที่ 5 — Function Flow Charts** | ภาพรวม workflow + decision tree | คนอยากเห็นภาพ |

## ภาพรวม Order Module

Order คือ "ใบสั่งซื้อ" ที่เกิดขึ้นเมื่อ User กด Checkout โมดูลนี้ประกอบด้วย 3 ไฟล์หลัก:

```
order.model.js      ← โครงสร้างข้อมูล Order ใน MongoDB
orderItem.model.js  ← โครงสร้างข้อมูลของแต่ละสินค้าในออเดอร์
order.controller.js ← Logic ทั้งหมด (สร้าง/ดู/อัปเดต)
```

---

## State Machine ของ Order

```
[สร้างออเดอร์] → Pending → Paid    → (จบ)
                         ↘ Canceled → (จบ)
                Pending → Canceled  → (จบ)

กฎเหล็ก: ห้ามย้อนกลับมา Pending จาก Paid หรือ Canceled เด็ดขาด
```

---

## `src/modules/order/orderItem.model.js`

```js
import mongoose from "mongoose";
```
> นำเข้า mongoose เพื่อสร้าง Schema

```js
export const orderItemSchema = new mongoose.Schema({
```
> ประกาศ Schema สำหรับ "สินค้า 1 รายการ" ในออเดอร์ — ไม่ได้สร้างเป็น Collection แยก แต่ฝังเป็น subdocument ใน Order

```js
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Product",
    required: true,
  },
```
> เก็บ ID ของสินค้า (อ้างอิงไปที่ Collection "Product") — ใช้เพื่อ populate ดูรายละเอียดสินค้าได้ในภายหลัง

```js
  productname: {
    type: String,
    required: true,
  },
```
> เก็บชื่อสินค้า ณ เวลาที่สั่งซื้อ — สำคัญมาก! เพราะถ้าภายหลัง admin เปลี่ยนชื่อสินค้า ออเดอร์เก่าจะยังแสดงชื่อเดิมถูกต้อง (historical snapshot)

```js
  price: {
    type: Number,
    required: true,
    min: [0, "Price cannot be negative"],
  },
```
> เก็บราคา ณ เวลาที่สั่งซื้อ — เหตุผลเดียวกัน ถ้าราคาเปลี่ยนทีหลัง ออเดอร์เก่าไม่กระทบ และ min:0 คือกฎว่าราคาติดลบไม่ได้

```js
  quantity: {
    type: Number,
    required: true,
    min: [1, "Quantity must be at least 1"],
  },
```
> จำนวนสินค้า ต้องมีอย่างน้อย 1 ชิ้น (ถ้า 0 ก็ไม่ควรอยู่ในออเดอร์)

---

## `src/modules/order/order.model.js`

```js
import mongoose from "mongoose";
import { orderItemSchema } from "./orderItem.model.js";
import { addressSchema } from "../user/address.model.js";
```
> นำเข้า Schema ย่อยทั้ง 2 ตัว — orderItemSchema ใช้เก็บรายการสินค้า, addressSchema ใช้เก็บที่อยู่จัดส่ง (ใช้ Schema เดียวกับ address ของ User เพื่อ reuse)

```js
const orderSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
```
> เก็บว่าออเดอร์นี้เป็นของ User คนไหน อ้างอิง ID จาก Collection "User"

```js
    items: [orderItemSchema],
```
> รายการสินค้าทั้งหมดในออเดอร์ เป็น array ของ orderItemSchema (subdocument)

```js
    deliveryAddress: {
      type: addressSchema,
      required: true,
    },
```
> ที่อยู่จัดส่ง — เป็นการ "คัดลอก" ข้อมูลที่อยู่มาฝังไว้ในออเดอร์เลย ไม่ได้อ้างอิง ID เพราะถ้า User แก้ที่อยู่ทีหลัง ออเดอร์เก่าต้องยังแสดงที่อยู่ตอนสั่งของ

```js
    subtotal: { type: Number, required: true },
```
> ราคารวมก่อนบวกค่าส่ง

```js
    shippingFee: {
      type: Number,
      required: true,
      default: 30,
    },
```
> ค่าจัดส่ง ค่า default คือ 30 บาท

```js
    total: { type: Number, required: true },
```
> ราคาสุทธิ (subtotal + shippingFee)

```js
    paymentMethod: {
      type: String,
      required: true,
      enum: {
        values: ["Cash on Delivery", "Bank transfer"],
      },
    },
```
> วิธีชำระเงิน — กำหนดไว้แค่ 2 ค่า ถ้าส่งค่าอื่นมา Mongoose จะ error อัตโนมัติ

```js
    status: {
      type: String,
      required: true,
      default: "Pending",
      enum: {
        values: ["Pending", "Paid", "Canceled"],
      },
    },
```
> สถานะออเดอร์ — ค่าเริ่มต้นคือ "Pending" เสมอ และจำกัดแค่ 3 ค่าเท่านั้น

```js
  { timestamps: true },
```
> เพิ่ม createdAt และ updatedAt อัตโนมัติ

---

## `src/modules/order/order.controller.js`

### Import ทั้งหมด

```js
import mongoose from "mongoose";
import { Order } from "./order.model.js";
import { Cart } from "../carts/cart.model.js";
import { Product } from "../products/product.model.js";
import { User } from "../user/user.model.js";
import { getGlobalUnitsReserved } from "../../utils/stock.utils.js";
```
> ต้องการทั้ง 4 Model เพราะ Checkout ต้องอ่านข้อมูลจากหลายที่พร้อมกัน และ getGlobalUnitsReserved ใช้เช็ค stock ที่ถูกจองไว้ทั่วระบบ

---

### ฟังก์ชัน 1: `createOrder` — สร้างออเดอร์ใหม่ (POST /api/orders/checkout)

```js
export const createOrder = async (req, res, next) => {
  const { addressId, paymentMethod } = req.body || {};
```
> รับ addressId (optional — ถ้าไม่ส่งมาจะใช้ที่อยู่ default) และ paymentMethod

```js
  if (!paymentMethod) {
    return res.status(400).json({ ... });
  }
```
> ถ้าไม่มีวิธีชำระเงิน หยุดทันที

```js
  const userId = req.user?.userId;
```
> ดึง userId จาก token ที่ authUser middleware ถอดรหัสให้แล้ว

```js
  const userProfile = await User.findById(userId);
  if (!userProfile || !userProfile.address || userProfile.address.length === 0) {
    return res.status(400).json({ ... });
  }
```
> ดึงข้อมูล User และเช็คว่ามีที่อยู่จัดส่งหรือยัง — ถ้ายังไม่มีที่อยู่เลย ไม่ให้ checkout

```js
  const chosenAddress = addressId
    ? userProfile.address.id(addressId)
    : userProfile.address.find((addr) => addr.isDefault === true) || userProfile.address[0];
```
> เลือกที่อยู่:
> - ถ้าส่ง addressId มา → ใช้ที่อยู่นั้น
> - ถ้าไม่ส่งมา → ใช้ที่อยู่ default
> - ถ้าไม่มี default → ใช้อันแรกใน array

```js
  const cart = await Cart.findOne({ userId }).populate("items.productId");
  if (!cart || cart.items.length === 0) {
    return res.status(400).json({ ... });
  }
```
> ดึงตะกร้าของ user นี้ และ populate เพื่อได้ข้อมูลสินค้าครบ — ถ้าตะกร้าว่าง ไม่ให้ checkout

```js
  let calculatedSubtotal = 0;
  const orderItems = [];
```
> ตัวแปรเก็บราคารวมและรายการสินค้า

```js
  for (const item of cart.items) {
    const product = item.productId;

    if (!product || !product.isActive) {
      return res.status(404).json({ ... });
    }
```
> วนลูปทุกสินค้าในตะกร้า — ถ้าสินค้าถูกลบ (soft delete) ไปแล้ว ไม่ให้ checkout

```js
    const globalUnitsHeld = await getGlobalUnitsReserved(product._id);
    const totalReservedByOthers = globalUnitsHeld - item.quantity;
    const realAvailableStock = product.quantity - totalReservedByOthers;

    if (realAvailableStock < item.quantity) {
      return res.status(400).json({ ... });
    }
```
> เช็ค stock จริง ณ ขณะนั้น:
> - globalUnitsHeld = จำนวนทั้งหมดที่ถูกจองในตะกร้า + pending orders ของทุก user
> - totalReservedByOthers = หักของเราออกไปก่อน เหลือที่คนอื่นจอง
> - realAvailableStock = stock ที่เหลือจริง ๆ สำหรับเรา
> - ถ้าไม่พอ → หยุด และบอกว่าสินค้าไม่เพียงพอ

```js
    calculatedSubtotal += product.price * item.quantity;

    orderItems.push({
      productId: product._id,
      productname: product.productname,
      price: product.price,
      quantity: item.quantity,
    });
  }
```
> คำนวณราคาและเก็บข้อมูลสินค้า (snapshot ราคา+ชื่อ ณ ตอนนี้)

```js
  const shippingFee = 30;
  const total = calculatedSubtotal + shippingFee;
```
> ค่าส่งคงที่ 30 บาท และคำนวณยอดรวม

```js
  const newOrder = new Order({
    userId,
    items: orderItems,
    deliveryAddress: {
      label: chosenAddress.label,
      recieveName: chosenAddress.recieveName,
      recieveAddress: chosenAddress.recieveAddress,
      recieveTel: chosenAddress.recieveTel,
      isDefault: chosenAddress.isDefault,
    },
    subtotal: calculatedSubtotal,
    shippingFee,
    total,
    paymentMethod,
    status: "Pending",
  });
```
> สร้าง Order object — ที่อยู่ถูก copy ค่าลงไปทุก field (ไม่ใช่แค่เก็บ ID) เพื่อ historical snapshot

```js
  await newOrder.save();
  cart.items = [];
  await cart.save();
```
> บันทึกออเดอร์ แล้วล้างตะกร้าทันที — ถ้าไม่ล้าง user จะ checkout ซ้ำได้ และ stock จะถูกจองซ้ำ

```js
  return res.status(201).json({
    success: true,
    message: `Order placed successfully! Used address profile: '${chosenAddress.label}'.`,
    data: newOrder,
  });
```
> ส่งกลับข้อมูลออเดอร์ที่สร้าง และบอก label ของที่อยู่ที่ใช้

---

### ฟังก์ชัน 2: `getMyOrders` — ดูออเดอร์ของตัวเอง (GET /api/orders)

```js
export const getMyOrders = async (req, res, next) => {
  const userId = req.user?.userId;
  const orders = await Order.find({ userId }).sort({ createdAt: -1 });
```
> ดึงออเดอร์ทั้งหมดของ user นี้ เรียงจากใหม่สุดก่อน (createdAt: -1)

> หมายเหตุ: ไม่ได้ populate ข้อมูลสินค้า เพราะ orderItem เก็บ productname และ price ไว้แล้ว ไม่จำเป็นต้อง join กับ Product Collection

---

### ฟังก์ชัน 3: `getAllOrders` — Admin ดูทุกออเดอร์ (GET /api/orders/all)

```js
export const getAllOrders = async (req, res, next) => {
  const orders = await Order.find()
    .sort({ createdAt: -1 })
    .populate("userId", "username email tel");
```
> ดึงทุกออเดอร์ และ populate ข้อมูล User เฉพาะ field ที่จำเป็น (username, email, tel) — ไม่เอา password

---

### ฟังก์ชัน 4: `getOrder` — ดูออเดอร์ทีละอัน (GET /api/orders/:orderId)

```js
  if (!mongoose.Types.ObjectId.isValid(orderId)) {
    return res.status(400).json({ ... });
  }
```
> เช็คก่อนว่า orderId มี format ถูกต้อง (24-char hex) — ถ้าไม่ใช่ MongoDB จะ throw CastError ซึ่งน่าเกลียดกว่า

```js
  const order = await Order.findById(orderId).populate("userId", "username email tel");
```
> ดึงออเดอร์ + populate ข้อมูลเจ้าของออเดอร์

> ⚠️ จุดบกพร่อง: endpoint นี้ไม่ได้เช็คว่า user ที่ขอดูเป็นเจ้าของออเดอร์หรือ admin — user คนอื่นสามารถดูออเดอร์ของคนอื่นได้ถ้ารู้ orderId

---

### ฟังก์ชัน 5: `updateOrder` — อัปเดตสถานะออเดอร์ (PUT /api/orders/:orderId)

```js
  const session = await mongoose.startSession();
  session.startTransaction();
```
> เปิด MongoDB Transaction — ถ้าขั้นตอนใดขั้นตอนหนึ่งล้มเหลว ระบบจะ rollback ทุกอย่างกลับ ป้องกัน stock ผิดพลาด

```js
  const order = await Order.findById(orderId).session(session);
```
> ดึงออเดอร์ภายใน transaction เดียวกัน (session) เพื่อ lock ข้อมูล

```js
  const previousStatus = order.status;
```
> จำสถานะเก่าไว้ก่อน เพื่อตรวจสอบว่า transition ถูกกฎหรือไม่

```js
  if (deliveryAddress) order.deliveryAddress = deliveryAddress;
  if (paymentMethod) order.paymentMethod = paymentMethod;
  if (shippingFee !== undefined) {
    order.shippingFee = shippingFee;
    order.total = order.subtotal + shippingFee;
  }
```
> อัปเดต metadata ทั่วไป (ที่อยู่ / วิธีชำระ / ค่าส่ง) — ถ้าส่งมาก็อัปเดต ถ้าไม่ส่งก็ข้าม

```js
  if (status && status !== previousStatus) {
```
> ถ้ามีการขอเปลี่ยน status และเปลี่ยนจริง (ไม่ใช่ status เดิม) → เข้า logic ตรวจสอบ

**RULE 1: Pending → Paid**
```js
  if (status === "Paid") {
    for (const item of order.items) {
      const updatedProduct = await Product.findOneAndUpdate(
        { _id: item.productId, quantity: { $gte: item.quantity } },
        { $inc: { quantity: -item.quantity } },
        { returnDocument: "after", session },
      );
      if (!updatedProduct) {
        await session.abortTransaction();
        ...
      }
    }
  }
```
> เมื่อ Paid → ตัด stock จริงออก:
> - `$gte: item.quantity` = เช็คพร้อมกันว่า stock มีพอในคำสั่งเดียว (atomic)
> - `$inc: { quantity: -item.quantity }` = ลด stock
> - ถ้า findOneAndUpdate ไม่เจอ (stock ไม่พอ) → abort transaction ทันที

**RULE 2: Paid → Canceled**
```js
  if (status === "Canceled" && previousStatus === "Paid") {
    for (const item of order.items) {
      await Product.findByIdAndUpdate(
        item.productId,
        { $inc: { quantity: item.quantity } },
        { session },
      );
    }
  }
```
> ถ้า cancel หลังจาก paid แล้ว → คืน stock กลับ

**RULE 3: Pending → Canceled**
```js
  if (status === "Canceled" && previousStatus === "Pending") {
    // no stock adjustment needed
  }
```
> ยังไม่ตัด stock ตั้งแต่ต้น (ตัดตอน Paid) ดังนั้นยกเลิกตอน Pending ไม่ต้องทำอะไร — stock จะ "ถูกปลดล็อก" อัตโนมัติเพราะ getGlobalUnitsReserved นับเฉพาะ Pending orders

**กฎห้าม: ย้อนกลับมา Pending**
```js
  if (
    (previousStatus === "Paid" || previousStatus === "Canceled") &&
    status === "Pending"
  ) {
    await session.abortTransaction();
    ...
  }
```
> ห้าม revert กลับมา Pending เด็ดขาด เพราะจะทำให้ stock logic พัง

```js
  await order.save({ session });
  await session.commitTransaction();
  session.endSession();
```
> บันทึกออเดอร์และ commit transaction — ทุกอย่างสำเร็จพร้อมกัน

```js
  } catch (error) {
    if (session.inTransaction()) {
      await session.abortTransaction();
    }
    session.endSession();
    next(error);
  }
```
> ถ้า error ใดๆ เกิดขึ้น → abort transaction (rollback) ทุกอย่าง แล้วส่ง error ไปให้ errorHandler

---

## สรุป Flow การ Checkout

```
User กด Checkout
     ↓
POST /api/orders/checkout
     ↓
authUser → ตรวจ JWT token
     ↓
createOrder:
  1. เช็ค paymentMethod
  2. ดึง User → เช็คมีที่อยู่ไหม
  3. เลือกที่อยู่ (addressId / default / อันแรก)
  4. ดึง Cart → เช็คไม่ว่าง
  5. วนลูปทุกสินค้า:
     - เช็คสินค้า isActive
     - เช็ค real available stock (หักของที่คนอื่นจองไว้)
     - เก็บ snapshot ราคา+ชื่อ
  6. คำนวณ subtotal, shipping, total
  7. สร้าง Order (status: Pending)
  8. ล้าง Cart
  9. ส่งกลับ Order data
```

---

### 📋 API Reference — Order Endpoints

#### Create Order (Checkout) — POST /api/orders/checkout

**Request body:**
```json
{
  "paymentMethod": "Cash on Delivery",
  "addressId": "64abc..."  
}
```
> `addressId` ไม่ต้องส่งก็ได้ — ถ้าไม่ส่ง จะใช้ที่อยู่ default หรืออันแรก

**Response (201) — สร้างออเดอร์สำเร็จ:**
```json
{
  "success": true,
  "message": "Order placed successfully! Used address profile: 'บ้าน'.",
  "data": {
    "_id": "orderId123...",
    "userId": "userId...",
    "items": [
      {
        "productId": "64abc...",
        "productname": "ข้าวผัดกระเพราไก่",
        "price": 55,
        "quantity": 2
      }
    ],
    "deliveryAddress": {
      "label": "บ้าน",
      "recieveName": "สมชาย",
      "recieveAddress": "123/4 สุขุมวิท กรุงเทพฯ",
      "recieveTel": "081-111-1111"
    },
    "subtotal": 110,
    "shippingFee": 30,
    "total": 140,
    "paymentMethod": "Cash on Delivery",
    "status": "Pending",
    "createdAt": "2025-01-01T00:00:00.000Z"
  }
}
```

**Error (400) — ตะกร้าว่าง:**
```json
{
  "success": false,
  "message": "Cannot place order, your cart is empty!"
}
```

**Error (400) — ไม่มีที่อยู่:**
```json
{
  "success": false,
  "message": "No delivery address profiles found on your account! Please configure an address before checking out."
}
```

**Error (400) — stock ไม่พอ:**
```json
{
  "success": false,
  "message": "Stock reservation failed for 'ข้าวผัดกระเพราไก่'. Only 1 units remain available."
}
```

#### ดูออเดอร์ของตัวเอง — GET /api/orders

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "_id": "orderId1...",
      "items": [...],
      "total": 140,
      "status": "Pending",
      "createdAt": "2025-01-01T00:00:00.000Z"
    }
  ]
}
```

#### ดูออเดอร์ทีละอัน — GET /api/orders/:orderId

| Auth | ✅ ต้องล็อกอิน |
| ⚠️ | ปัจจุบัน **ไม่ได้ตรวจ ownership** — คนอื่นรู้ ID ก็ดูได้ |

#### เปลี่ยนสถานะออเดอร์ — PUT /api/orders/:orderId

**Request body:**
```json
{ "status": "Paid" }
```
หรือ
```json
{ "status": "Canceled" }
```

**State Machine (กฎการเปลี่ยนสถานะ):**
```
Pending  ──→  Paid      ✅ (ตัด stock จริง)
Pending  ──→  Canceled  ✅ (ไม่ต้องทำอะไร — stock ปลดล็อคอัตโนมัติ)
Paid     ──→  Canceled  ✅ (คืน stock)
Paid/Canceled ──→ Pending ❌ (ห้าม!)
```

### 🔄 Sequence Diagram — Checkout Flow

```
Frontend (User กด "สั่งซื้อ")     Backend                          MongoDB
         │                            │                               │
         │ POST /api/orders/checkout   │                               │
         │ { paymentMethod,           │                               │
         │   addressId? }             │                               │
         │───────────────────────────>│                               │
         │                            │                               │
         │                            │ 1. ดึง User → เช็คมีที่อยู่    │
         │                            │──────────────────────────────>│
         │                            │<─── user document ────────────│
         │                            │                               │
         │                            │ 2. เลือกที่อยู่               │
         │                            │    (addressId / default / อันแรก)│
         │                            │                               │
         │                            │ 3. ดึง Cart → เช็คไม่ว่าง     │
         │                            │──────────────────────────────>│
         │                            │<─── cart + items ────────────│
         │                            │                               │
         │                            │ 4. วนลูปแต่ละ item:           │
         │                            │    - getGlobalUnitsReserved   │
         │                            │    - คำนวณ realAvailableStock│
         │                            │    - เช็คว่า stock พอไหม     │
         │                            │    - snapshot ราคา+ชื่อ       │
         │                            │                               │
         │                            │ 5. สร้าง Order (status:Pending)│
         │                            │──────────────────────────────>│
         │                            │<─── order created ───────────│
         │                            │                               │
         │                            │ 6. ล้าง Cart (items = [])     │
         │                            │──────────────────────────────>│
         │                            │                               │
         │<── 201 + order data ──────│                               │
         │                            │                               │
```

### 🧪 ทดสอบด้วย curl

```bash
# 0. ก่อน checkout: ต้องมีสินค้าในตะกร้าก่อน
# ถ้ายังไม่มี:
# curl -X POST http://localhost:3000/api/carts \
#   -H "Content-Type: application/json" \
#   -b cookies.txt \
#   -d '{"productId":"ใส่IDสินค้า","quantity":2}'

# 1. checkout
curl -X POST http://localhost:3000/api/orders/checkout \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{"paymentMethod":"Cash on Delivery"}'

# 2. ดูออเดอร์ของตัวเอง
curl http://localhost:3000/api/orders -b cookies.txt

# 3. เปลี่ยนสถานะเป็น Paid (ถ้าเป็น admin หรือมีสิทธิ์)
curl -X PUT http://localhost:3000/api/orders/<ใส่orderId> \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{"status":"Paid"}'

# 4. ยกเลิกออเดอร์
curl -X PUT http://localhost:3000/api/orders/<ใส่orderId> \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{"status":"Canceled"}'
```

---

### 🔍 Code Deep Dive — อินพุต → เอาต์พุต ทุกฟังก์ชัน

---

### createOrder — POST /api/orders/checkout

#### ✅ Scenario: checkout สำเร็จ

**Input:**
```
POST /api/orders/checkout
Cookie: accessToken=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Body: { "paymentMethod": "Cash on Delivery" }
```
(ไม่ส่ง addressId → จะใช้ default address)

**ทีละบรรทัด:**

```
1. const { addressId, paymentMethod } = req.body || {};
   → addressId = undefined, paymentMethod = "Cash on Delivery"

2. if (!paymentMethod) → false (มีค่า) → ข้ามไป

3. const userId = req.user?.userId;
   → userId = "6612345678abcdef01234567" (จาก JWT token middleware)

4. const userProfile = await User.findById(userId);
   → MongoDB Query: db.users.find({ _id: ObjectId("6612345678abcdef01234567") })
   → ผลลัพธ์:
     {
       _id: "6612345678abcdef01234567",
       username: "somchai",
       address: [
         { _id: "addr1", label: "บ้าน", recieveName: "สมชาย", recieveAddress: "123/4 สุขุมวิท", recieveTel: "081-111-1111", isDefault: true },
         { _id: "addr2", label: "ที่ทำงาน", recieveName: "สมชาย", recieveAddress: "567 ถ.พระราม 9", recieveTel: "081-222-2222", isDefault: false }
       ]
     }

5. if (!userProfile || !userProfile.address || userProfile.address.length === 0)
   → userProfile มี, address เป็น array ยาว 2 → false → ข้ามไป

6. const chosenAddress = addressId
     ? userProfile.address.id(addressId)
     : userProfile.address.find((addr) => addr.isDefault === true) || userProfile.address[0];
   → addressId = undefined → ใช้ default
   → userProfile.address.find(addr => addr.isDefault === true)
   → พบ addr ที่ isDefault: true → chosenAddress = { _id: "addr1", label: "บ้าน", ... }

7. const cart = await Cart.findOne({ userId }).populate("items.productId");
   → MongoDB Query: db.carts.find({ userId: ObjectId("6612345678abcdef01234567") })
     + populate: db.products.find({ _id: { $in: [ObjectId("prod1"), ObjectId("prod2")] } })
   → ผลลัพธ์:
     {
       _id: "cart123",
       userId: "6612345678abcdef01234567",
       items: [
         {
           _id: "cartItem1",
           quantity: 2,
           productId: {
             _id: "64abc123...",
             productname: "ข้าวผัดกระเพราไก่",
             price: 55,
             quantity: 100,        // stock ทั้งหมด
             isActive: true
           }
         },
         {
           _id: "cartItem2",
           quantity: 1,
           productId: {
             _id: "64def456...",
             productname: "ต้มยำกุ้ง",
             price: 80,
             quantity: 50,
             isActive: true
           }
         }
       ]
     }

8. if (!cart || cart.items.length === 0) → false → ข้ามไป

--- เริ่ม loop for (const item of cart.items) ---

───────────────────── รอบที่ 1: ข้าวผัดกระเพราไก่ ─────────────────────

9. const product = item.productId;
   → product = { _id: "64abc123...", productname: "ข้าวผัดกระเพราไก่", price: 55, quantity: 100, isActive: true }

10. if (!product || !product.isActive) → false → ข้ามไป

11. const globalUnitsHeld = await getGlobalUnitsReserved(product._id);
    → เรียก utility ที่ aggregate orders: db.orders.aggregate([
        { $match: { status: "Pending", "items.productId": ObjectId("64abc123...") } },
        { $unwind: "$items" },
        { $match: { "items.productId": ObjectId("64abc123...") } },
        { $group: { _id: null, total: { $sum: "$items.quantity" } } }
      ])
    → สมมติมีออเดอร์ Pending ของ user อื่นที่จองไว้ 5 ชิ้น + user นี้จองในตะกร้า 2 ชิ้น
    → globalUnitsHeld = 7

12. const totalReservedByOthers = globalUnitsHeld - item.quantity;
    → totalReservedByOthers = 7 - 2 = 5  (ของคนอื่น)

13. const realAvailableStock = product.quantity - totalReservedByOthers;
    → realAvailableStock = 100 - 5 = 95

14. if (realAvailableStock < item.quantity) → 95 < 2 → false → ข้ามไป

15. calculatedSubtotal += product.price * item.quantity;
    → calculatedSubtotal = 0 + (55 * 2) = 110

16. orderItems.push({ productId, productname, price, quantity });
    → orderItems = [{ productId: "64abc123...", productname: "ข้าวผัดกระเพราไก่", price: 55, quantity: 2 }]

───────────────────── รอบที่ 2: ต้มยำกุ้ง ─────────────────────

17. product = { _id: "64def456...", productname: "ต้มยำกุ้ง", price: 80, quantity: 50, isActive: true }
18. !product || !product.isActive → false
19. globalUnitsHeld = 0 (ไม่มี Pending order ของสินค้านี้)
20. totalReservedByOthers = 0 - 1 = -1 → 0 (ไม่ติดลบ เพราะ Math.max ใน utility)
21. realAvailableStock = 50 - 0 = 50
22. 50 < 1 → false
23. calculatedSubtotal = 110 + (80 * 1) = 190
24. orderItems = [ ... , { productId: "64def456...", productname: "ต้มยำกุ้ง", price: 80, quantity: 1 }]

───────────────────── จบ loop ─────────────────────

25. const shippingFee = 30;
26. const total = calculatedSubtotal + shippingFee = 190 + 30 = 220;

27. const newOrder = new Order({
       userId: "6612345678abcdef01234567",
       items: [
         { productId: "64abc123...", productname: "ข้าวผัดกระเพราไก่", price: 55, quantity: 2 },
         { productId: "64def456...", productname: "ต้มยำกุ้ง", price: 80, quantity: 1 }
       ],
       deliveryAddress: { label: "บ้าน", recieveName: "สมชาย", recieveAddress: "123/4 สุขุมวิท กรุงเทพฯ", recieveTel: "081-111-1111", isDefault: true },
       subtotal: 190,
       shippingFee: 30,
       total: 220,
       paymentMethod: "Cash on Delivery",
       status: "Pending"
     });

28. await newOrder.save();
    → MongoDB: db.orders.insertOne({ ... })
    → newOrder._id = "orderId987..."

29. cart.items = [];
30. await cart.save();
    → MongoDB: db.carts.updateOne({ _id: "cart123" }, { $set: { items: [] } })

31. return res.status(201).json({
       success: true,
       message: "Order placed successfully! Used address profile: 'บ้าน'.",
       data: newOrder
     });
```

**HTTP Response (201):**
```json
{
  "success": true,
  "message": "Order placed successfully! Used address profile: 'บ้าน'.",
  "data": {
    "_id": "orderId987...",
    "userId": "6612345678abcdef01234567",
    "items": [
      { "productId": "64abc123...", "productname": "ข้าวผัดกระเพราไก่", "price": 55, "quantity": 2 },
      { "productId": "64def456...", "productname": "ต้มยำกุ้ง", "price": 80, "quantity": 1 }
    ],
    "deliveryAddress": { "label": "บ้าน", "recieveName": "สมชาย", "recieveAddress": "123/4 สุขุมวิท กรุงเทพฯ", "recieveTel": "081-111-1111" },
    "subtotal": 190,
    "shippingFee": 30,
    "total": 220,
    "paymentMethod": "Cash on Delivery",
    "status": "Pending",
    "createdAt": "2025-06-14T10:30:00.000Z"
  }
}
```

---

#### ❌ Scenario 1: ตะกร้าว่าง

**Input:**
```json
{ "paymentMethod": "Cash on Delivery" }
```
(ตะกร้าของ user ว่าง — items = [])

**Execution:**
```
1. const cart = await Cart.findOne({ userId }).populate("items.productId");
   → cart = { _id: "cart123", userId: "...", items: [] }

2. if (!cart || cart.items.length === 0) → true → เข้าเงื่อนไข

3. return res.status(400).json({
     success: false,
     message: "Cannot place order, your cart is empty!"
   });
```

**HTTP Response (400):**
```json
{
  "success": false,
  "message": "Cannot place order, your cart is empty!"
}
```

---

#### ❌ Scenario 2: ไม่มีที่อยู่

**Input:**
```json
{ "paymentMethod": "Cash on Delivery" }
```
(User ยังไม่ได้เพิ่มที่อยู่เลย — address = [])
หรือ User ไม่มีในระบบ

**Execution (กรณีไม่มี User):**
```
1. const userProfile = await User.findById(userId);
   → userProfile = null (ไม่พบ user)

2. if (!userProfile || !userProfile.address || userProfile.address.length === 0)
   → !userProfile → true

3. return res.status(400).json({
     success: false,
     message: "No delivery address profiles found on your account! Please configure an address before checking out."
   });
```

**Execution (กรณี address ว่าง):**
```
1. userProfile = { _id: "...", address: [] }  (array ว่าง)
2. !userProfile → false, !userProfile.address → false, userProfile.address.length === 0 → true
3. return 400 + "No address found..."
```

**HTTP Response (400):**
```json
{
  "success": false,
  "message": "No delivery address profiles found on your account! Please configure an address before checking out."
}
```

---

#### ❌ Scenario 3: stock ไม่พอ

**Input:**
```json
{ "paymentMethod": "Cash on Delivery" }
```
(ตะกร้ามี ข้าวผัดกระเพราไก่ จำนวน 5 แต่ stock จริงเหลือแค่ 1)

**Execution:**
```
1. globalUnitsHeld = await getGlobalUnitsReserved(product._id)
   → ในระบบมี Pending orders ของคนอื่นที่จองไว้ 3 ชิ้น, user นี้จองใน cart 5 ชิ้น
   → globalUnitsHeld = 8

2. totalReservedByOthers = 8 - 5 = 3

3. realAvailableStock = product.quantity - totalReservedByOthers
   → สมมติ product.quantity = 4 (stock ทั้งหมด 4 ชิ้น)
   → realAvailableStock = 4 - 3 = 1

4. if (realAvailableStock < item.quantity) → 1 < 5 → true

5. return res.status(400).json({
     success: false,
     message: "Stock reservation failed for 'ข้าวผัดกระเพราไก่'. Only 1 units remain available."
   });
```

**HTTP Response (400):**
```json
{
  "success": false,
  "message": "Stock reservation failed for 'ข้าวผัดกระเพราไก่'. Only 1 units remain available."
}
```

---

#### ❌ Scenario 4: addressId ไม่ถูกต้อง

**Input:**
```json
{
  "paymentMethod": "Cash on Delivery",
  "addressId": "000000000000000000000000"
}
```
(addressId ที่ส่งมาไม่มีอยู่ใน array address ของ user คนนี้)

**Execution:**
```
1. const chosenAddress = addressId
     ? userProfile.address.id(addressId)
     : ...
   → addressId = "000000000000000000000000"
   → userProfile.address.id("000000000000000000000000") = null (Mongoose subdocument `.id()` หาไม่เจอ)

2. เมื่อ chosenAddress = null → บรรทัดถัดไปที่ใช้ chosenAddress.label จะ throw TypeError
   → เกิด error ตกไป catch → 500
```

**⚠️ หมายเหตุ:** โค้ดปัจจุบันไม่ได้เช็ค `if (!chosenAddress)` ก่อนใช้ ทำให้เกิด unhandled error ควรเพิ่ม guard:
```js
if (!chosenAddress) {
  return res.status(400).json({
    success: false,
    message: "Address not found!"
  });
}
```

**HTTP Response (500 — จุดบกพร่อง):**
```json
{
  "success": false,
  "message": "Cannot read properties of null (reading 'label')"
}
```

---

### getMyOrders — GET /api/orders

#### ✅ Scenario: มีออเดอร์

**Input:**
```
GET /api/orders
Cookie: accessToken=eyJhbG...
```

**ทีละบรรทัด:**
```
1. const userId = req.user?.userId;
   → userId = "6612345678abcdef01234567"

2. const orders = await Order.find({ userId }).sort({ createdAt: -1 });
   → MongoDB Query: db.orders.find({ userId: ObjectId("6612345678abcdef01234567") })
        .sort({ createdAt: -1 })
   → ผลลัพธ์:
     [
       { _id: "order987...", userId: "...", items: [...], total: 220, status: "Pending", createdAt: ISODate("2025-06-14T10:30:00Z") },
       { _id: "order654...", userId: "...", items: [...], total: 150, status: "Paid", createdAt: ISODate("2025-06-13T09:00:00Z") },
     ]

3. return res.status(200).json({ success: true, data: orders });
```

**HTTP Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "_id": "order987...",
      "userId": "6612345678abcdef01234567",
      "items": [...],
      "total": 220,
      "status": "Pending",
      "createdAt": "2025-06-14T10:30:00.000Z"
    },
    {
      "_id": "order654...",
      "total": 150,
      "status": "Paid",
      "createdAt": "2025-06-13T09:00:00.000Z"
    }
  ]
}
```

#### ✅ Scenario: ไม่มีออเดอร์ (คืน array ว่าง)

```
1. orders = await Order.find({ userId }).sort({ createdAt: -1 })
   → ผลลัพธ์: []
2. return 200 + { success: true, data: [] }
```

**HTTP Response (200):**
```json
{
  "success": true,
  "data": []
}
```

---

### getAllOrders — GET /api/orders/all

#### ✅ Scenario: Admin ดูออเดอร์ทั้งหมด

**Input:**
```
GET /api/orders/all
Cookie: accessToken=eyJhbG... (admin token)
```

**ทีละบรรทัด:**
```
1. const orders = await Order.find()
       .sort({ createdAt: -1 })
       .populate("userId", "username email tel");
   → MongoDB Query:
     db.orders.find().sort({ createdAt: -1 })
     + populate:
       db.users.find(
         { _id: { $in: [ObjectId("user1"), ObjectId("user2")] } },
         { username: 1, email: 1, tel: 1 }
       )
   → ผลลัพธ์: orders ที่ owner name/email/tel ถูก embed แทน ObjectId

2. return res.status(200).json({ success: true, data: orders });
```

**HTTP Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "_id": "order987...",
      "userId": {
        "_id": "6612345678abcdef01234567",
        "username": "somchai",
        "email": "somchai@mail.com",
        "tel": "081-111-1111"
      },
      "items": [...],
      "total": 220,
      "status": "Pending",
      "createdAt": "2025-06-14T10:30:00.000Z"
    }
  ]
}
```

---

### getOrder — GET /api/orders/:orderId

#### ✅ Scenario: orderId ถูกต้องและพบออเดอร์

**Input:**
```
GET /api/orders/6612345678abcdef0123abcd
Cookie: accessToken=eyJhbG...
```

**ทีละบรรทัด:**
```
1. if (!mongoose.Types.ObjectId.isValid(orderId))
   → "6612345678abcdef0123abcd" → 24 ตัว → valid → false → ข้ามไป

2. const order = await Order.findById(orderId).populate("userId", "username email tel");
   → MongoDB Query: db.orders.find({ _id: ObjectId("6612345678abcdef0123abcd") })
     + populate: db.users.find({ _id: ObjectId("userId") }, { username: 1, email: 1, tel: 1 })
   → พบ order → order = { _id: "...", userId: { _id, username, email, tel }, items: [...], ... }

3. if (!order) → false

4. return res.status(200).json({ success: true, data: order });
```

**HTTP Response (200):**
```json
{
  "success": true,
  "data": {
    "_id": "6612345678abcdef0123abcd",
    "userId": {
      "_id": "6612345678abcdef01234567",
      "username": "somchai",
      "email": "somchai@mail.com",
      "tel": "081-111-1111"
    },
    "items": [...],
    "total": 220,
    "status": "Pending",
    "createdAt": "2025-06-14T10:30:00.000Z"
  }
}
```

#### ❌ Scenario: orderId ไม่ valid (ไม่ใช่ 24-char hex)

**Input:**
```
GET /api/orders/invalid-id
```

**Execution:**
```
1. mongoose.Types.ObjectId.isValid("invalid-id") → false
2. return res.status(400).json({
     success: false,
     message: "Invalid Order ID format!"
   });
```

**HTTP Response (400):**
```json
{
  "success": false,
  "message": "Invalid Order ID format!"
}
```

#### ❌ Scenario: ไม่พบออเดอร์ (orderId valid แต่ไม่มีใน DB)

**Input:**
```
GET /api/orders/aaaaaaaaaaaaaaaaaaaaaaaa
```

**Execution:**
```
1. ObjectId.isValid → true
2. const order = await Order.findById("aaaaaaaaaaaaaaaaaaaaaaaa")
   → MongoDB Query: db.orders.find({ _id: ObjectId("aaaaaaaaaaaaaaaaaaaaaaaa") })
   → order = null (ไม่พบ)
3. if (!order) → true
4. return res.status(404).json({
     success: false,
     message: "Order not found!"
   });
```

**HTTP Response (404):**
```json
{
  "success": false,
  "message": "Order not found!"
}
```

---

### updateOrder — PUT /api/orders/:orderId

**ภาพรวม State Machine:**
```
            ┌──────────────────────────────────┐
            │                                  │
            │    updateOrder                    │
            │    (transaction)                  │
            │                                  │
     ┌──────▼──────┐
     │   Pending    │
     └──┬───────┬──┘
        │       │
        │       │  status = "Canceled"
        │       │  (ไม่ต้องยุ่ง stock)
        │       ▼
        │   ┌──────────┐
        │   │ Canceled  │
        │   └──────────┘
        │
        │  status = "Paid"
        │  atomic check: quantity $gte item.quantity
        │  $inc: quantity = quantity - item.quantity
        ▼
    ┌────────┐
    │  Paid   │
    └──┬─────┘
       │
       │  status = "Canceled"
       │  $inc: quantity = quantity + item.quantity (คืน stock)
       ▼
    ┌──────────┐
    │ Canceled  │
    └──────────┘

    เส้นต้องห้าม:
    Paid ──✗──► Pending
    Canceled ──✗──► Pending
```

---

#### ✅ Pending → Paid (ตัด stock จริง)

**Input:**
```
PUT /api/orders/orderId987...
Body: { "status": "Paid" }
```

**ข้อมูลก่อนอัปเดต (ใน DB):**
```
Order:
  _id: "orderId987...",
  status: "Pending",
  items: [
    { productId: "64abc123...", productname: "ข้าวผัดกระเพราไก่", price: 55, quantity: 2 },
    { productId: "64def456...", productname: "ต้มยำกุ้ง", price: 80, quantity: 1 }
  ]

Product (ข้าวผัดกระเพราไก่):
  _id: "64abc123...",
  quantity: 100

Product (ต้มยำกุ้ง):
  _id: "64def456...",
  quantity: 50
```

**ทีละบรรทัด:**
```
1. const session = await mongoose.startSession();
   session.startTransaction();
   → เปิด MongoDB transaction สร้าง session

2. const order = await Order.findById(orderId).session(session);
   → MongoDB: db.orders.find({ _id: ObjectId("orderId987...") }).session(session)
   → order = { _id: "orderId987...", status: "Pending", items: [...], ... }

3. const previousStatus = order.status;
   → previousStatus = "Pending"

4. if (status && status !== previousStatus)
   → status = "Paid", previousStatus = "Pending" → true → เข้าเงื่อนไข

5. if (status === "Paid")
   → "Paid" === "Paid" → true → เข้า loop

───────────────────── รอบที่ 1: ข้าวผัดกระเพราไก่ (quantity: 2) ─────────────────────

6. const updatedProduct = await Product.findOneAndUpdate(
     { _id: item.productId, quantity: { $gte: item.quantity } },
     { $inc: { quantity: -item.quantity } },
     { returnDocument: "after", session }
   );
   → MongoDB Command (atomic):
     db.products.findOneAndUpdate(
       { _id: ObjectId("64abc123..."), quantity: { $gte: 2 } },
       { $inc: { quantity: -2 } },
       { returnDocument: "after", session }
     )
   → เงื่อนไข $gte: 2 → เช็คก่อนลดว่า stock ≥ 2 หรือไม่
   → quantity ปัจจุบัน = 100 ≥ 2 → ผ่าน → ลดลง 2 → updatedProduct.quantity = 98
   → updatedProduct = { _id: "64abc123...", quantity: 98, ... }

7. if (!updatedProduct) → false (มีค่า) → ข้าม abort

───────────────────── รอบที่ 2: ต้มยำกุ้ง (quantity: 1) ─────────────────────

8. await Product.findOneAndUpdate(
     { _id: ObjectId("64def456..."), quantity: { $gte: 1 } },
     { $inc: { quantity: -1 } },
     { returnDocument: "after", session }
   )
   → quantity ปัจจุบัน = 50 ≥ 1 → ผ่าน → updatedProduct.quantity = 49

9. order.status = "Paid";
10. await order.save({ session });
    → MongoDB: db.orders.updateOne({ _id: "orderId987..." }, { $set: { status: "Paid" } }).session(session)

11. await session.commitTransaction();
    → ทั้ง order และ products อัปเดตพร้อมกัน (atomic)
```

**ข้อมูลหลังอัปเดต:**
```
Order:
  _id: "orderId987...",
  status: "Paid",                   ← เปลี่ยนจาก Pending

Product (ข้าวผัดกระเพราไก่):
  _id: "64abc123...",
  quantity: 98                      ← ลดลง 2

Product (ต้มยำกุ้ง):
  _id: "64def456...",
  quantity: 49                      ← ลดลง 1
```

**HTTP Response (200):**
```json
{
  "success": true,
  "data": {
    "_id": "orderId987...",
    "status": "Paid",
    "items": [...]
  }
}
```

---

#### ✅ Pending → Canceled (ปลดล็อค stock อัตโนมัติ)

**Input:**
```
PUT /api/orders/orderId987...
Body: { "status": "Canceled" }
```

**ทีละบรรทัด:**
```
1. previousStatus = "Pending"
2. status = "Canceled"

3. status !== previousStatus → true

4. if (status === "Paid") → false (เป็น "Canceled")

5. if (status === "Canceled" && previousStatus === "Paid")
   → "Canceled" === "Canceled" true, แต่ "Pending" === "Paid" false → ข้ามไป

6. if (status === "Canceled" && previousStatus === "Pending")
   → true → // no stock adjustment needed (comment ในโค้ด)
   ★ ไม่มีการ query ถึง Product Collection เลย ★

7. order.status = "Canceled";
8. await order.save({ session });
9. await session.commitTransaction();
```

**ทำไมถึงไม่ต้องคืน stock?**

เนื่องจากตอน Pending → Paid ยังไม่ได้ตัด stock จริง (ตัดเฉพาะตอน Paid) ดังนั้น Pending → Canceled จึงไม่ต้องทำอะไร

**stock ถูกปลดล็อคอัตโนมัติยังไง?**
```
ก่อน checkout: getGlobalUnitsReserved นับรวม Pending orders ทั้งหมด
   → globalUnitsHeld = 7 (รวม Pending order ที่พึ่งยกเลิก)

หลังยกเลิก (Pending → Canceled):
   → ออเดอร์นี้ status = "Canceled" → getGlobalUnitsReserved aggregate
     filter { status: "Pending" } ไม่นับรวมอีกต่อไป
   → globalUnitsHeld = 7 - 2 = 5 (สำหรับข้าวผัดกระเพราไก่)
   → stock 2 ชิ้นที่เคยถูก "จอง" ผ่าน Pending order ถูกปลดล็อคอัตโนมัติ
```

**ข้อมูลหลังอัปเดต:**
```
Order:
  _id: "orderId987...",
  status: "Canceled"

Product: ไม่มีการเปลี่ยนแปลงใดๆ (quantity เท่าเดิม)
```

**HTTP Response (200):**
```json
{
  "success": true,
  "data": {
    "_id": "orderId987...",
    "status": "Canceled",
    "items": [...]
  }
}
```

---

#### ✅ Paid → Canceled (คืน stock กลับ)

**Input:**
```
PUT /api/orders/orderId987...
Body: { "status": "Canceled" }
```
(สถานะเดิม = "Paid")

**ข้อมูลก่อนอัปเดต:**
```
Order:
  _id: "orderId987...",
  status: "Paid",

Product (ข้าวผัดกระเพราไก่): quantity = 98
Product (ต้มยำกุ้ง):          quantity = 49
```

**Execution:**
```
1. previousStatus = "Paid"
2. status = "Canceled"

3. if (status === "Paid") → false

4. if (status === "Canceled" && previousStatus === "Paid")
   → true → เข้า loop คืน stock

───────────────────── รอบที่ 1: ข้าวผัดกระเพราไก่ ─────────────────────
5. await Product.findByIdAndUpdate(
     item.productId,
     { $inc: { quantity: item.quantity } },   // +2
     { session }
   );
   → MongoDB: db.products.findOneAndUpdate(
       { _id: ObjectId("64abc123...") },
       { $inc: { quantity: 2 } },
       { session }
     )
   → quantity = 98 + 2 = 100

───────────────────── รอบที่ 2: ต้มยำกุ้ง ─────────────────────
6. await Product.findByIdAndUpdate(
     item.productId,
     { $inc: { quantity: item.quantity } },   // +1
     { session }
   );
   → quantity = 49 + 1 = 50

7. order.status = "Canceled";
8. await order.save({ session });
9. await session.commitTransaction();
```

**ข้อมูลหลังอัปเดต:**
```
Order:
  _id: "orderId987...",
  status: "Canceled"

Product (ข้าวผัดกระเพราไก่): quantity = 100  ← คืนกลับเท่าเดิม
Product (ต้มยำกุ้ง):          quantity = 50   ← คืนกลับเท่าเดิม
```

**HTTP Response (200):**
```json
{
  "success": true,
  "data": {
    "_id": "orderId987...",
    "status": "Canceled",
    "items": [...]
  }
}
```

---

#### ❌ Paid → Pending (ห้าม!)

**Input:**
```
PUT /api/orders/orderId987...
Body: { "status": "Pending" }
```
(สถานะเดิม = "Paid")

**Execution:**
```
1. previousStatus = "Paid"
2. status = "Pending"

3. status !== previousStatus → true

4. if (status === "Paid") → false

5. if (
     (previousStatus === "Paid" || previousStatus === "Canceled") &&
     status === "Pending"
   )
   → ("Paid" === "Paid" || ...) = true, "Pending" === "Pending" = true
   → true → abort!

6. await session.abortTransaction();
   session.endSession();

7. return res.status(400).json({
     success: false,
      message: `Illegal state transition! Cannot revert an order back to Pending from '${previousStatus}'.`
   });
```

**HTTP Response (400):**
```json
{
  "success": false,
  "message": "Illegal state transition! Cannot revert an order back to Pending from 'Paid'."
}
```

---

#### ❌ Canceled → Pending (ห้าม!)

**Input:**
```
PUT /api/orders/orderId987...
Body: { "status": "Pending" }
```
(สถานะเดิม = "Canceled")

**Execution:**
```
1. previousStatus = "Canceled"
2. status = "Pending"

3. (previousStatus === "Paid" || previousStatus === "Canceled") && status === "Pending"
   → (false || true) = true, true && true = true → abort!
```

**HTTP Response (400):**
```json
{
  "success": false,
  "message": "Illegal state transition! Cannot revert an order back to Pending from 'Canceled'."
}
```

---

#### 🧪 Atomic Check Diagram — Pending → Paid

```
MongoDB Command:
  db.products.findOneAndUpdate(
    {
      _id: ObjectId("64abc123..."),
      quantity: { $gte: 2 }       ← atomic condition!
    },
    {
      $inc: { quantity: -2 }
    }
  )

    ┌─────────────────────────────────────────────┐
    │  findOneAndUpdate เป็น atomic operation      │
    │  ในระดับ document                            │
    │                                             │
    │  1. MongoDB lock document product            │
    │  2. เช็ค quantity >= 2 ?                     │
    │     ├── ใช่ → ลด quantity ลง 2, return new   │
    │     └── ไม่ → return null (ไม่เปลี่ยนแปลง)    │
    │  3. unlock document                          │
    └─────────────────────────────────────────────┘

  กรณี concurrent request 2 อันพร้อมกัน:
    Req A: Pending → Paid (ข้าวผัดกระเพรา x2)
    Req B: Pending → Paid (ข้าวผัดกระเพรา x3)

    Document quantity เริ่มต้น = 100

    ── เวลา ────────────────────────────────────►

    Req A: findOneAndUpdate({ quantity: { $gte: 2 } }, { $inc: -2 })
           → เช็ค 100 >= 2 → ผ่าน → quantity = 98

    Req B: findOneAndUpdate({ quantity: { $gte: 3 } }, { $inc: -3 })
           → เช็ค 98 >= 3 → ผ่าน → quantity = 95

    ★ ไม่มีทางเกิด race condition
    ★ MongoDB serializes write operations ต่อ document
```

---

## 🧭 Function Flow Charts — ภาพรวม workflow ทั้ง module

> แผนภาพการทำงานของแต่ละฟังก์ชัน — เห็นภาพรวมก่อนอ่าน detail

### createOrder — POST /api/orders/checkout

```
FLOW CHART:

  START: POST /api/orders/checkout (authUser)
    │
    ▼
  [รับ body: addressId?, paymentMethod]
    │
    ├── !paymentMethod → 400
    │
    ▼
  User.findById(userId)
    ├── !userProfile → 404
    ├── !address / length === 0 → 400
    │
    ▼
  chosenAddress = addressId 
    ? userProfile.address.id(addressId)  ── ถ้าไม่เจอ → 404
    : userProfile.address.find(isDefault) || address[0]
    │
    ▼
  Cart.findOne({ userId }).populate("items.productId")
    ├── !cart → 400 (cart not found)
    └── cart.items.length === 0 → 400 (empty cart)
    │
    ▼
  for each item in cart.items (loop):
    │
    ├── product not found / inactive → 404
    │
    ▼
    getGlobalUnitsReserved(productId)
      │
      ▼
    realAvailableStock = product.quantity - (globalUnitsHeld - item.quantity)
      │
    stock < item.quantity → 400
      │
    stock >= item.quantity → calculatedSubtotal += price * qty
      │
    push orderItems: { productId, productname, price, quantity }
      │
    ──→ วนจนครบทุก item
    │
    ▼
  shippingFee = 30
  total = subtotal + shippingFee
    │
    ▼
  new Order({ userId, items, deliveryAddress, subtotal, shippingFee, total, paymentMethod, status: "Pending" })
    │
    ▼
  await newOrder.save()
    │
    ▼
  cart.items = []; await cart.save()  ⬅ ล้างตะกร้า
    │
    ▼
  return 201 + order data
    │
    ▼
  catch(error) → next(error)
```

```
DECISION TREE:

  POST /api/orders/checkout (cookie: accessToken)
    │
    ├── authUser fails → 401
    │
    └── authUser passes
         │
         ├── paymentMethod missing → 400
         │
         └── paymentMethod ok → check user
              │
              ├── user not found → 404
              ├── user has no address → 400
              │
              └── user has address → check cart
                   │
                   ├── cart empty → 400
                   │
                   └── cart has items → loop through items
                        │
                        ├── product inactive → 404
                        ├── stock ไม่พอ → 400
                        │
                        └── all items pass → create Order
                             │
                             ├── save error → next(error)
                             │
                             └── success → clear cart → 201
```

---

### getMyOrders — GET /api/orders

```
FLOW CHART:

  START: GET /api/orders (authUser)
    │
    ▼
  Order.find({ userId }).sort({ createdAt: -1 })
    │
    ▼
  return 200 + orders array
    │
    ▼
  catch(error) → next(error)
```

```
DECISION TREE:

  GET /api/orders (cookie: accessToken)
    │
    ├── authUser fails → 401
    │
    └── authUser passes
         │
         ├── find error → next(error)
         │
         └── success → 200 + orders[]
```

---

### getAllOrders — GET /api/orders/all

```
FLOW CHART:

  START: GET /api/orders/all (authAdmin)
    │
    ▼
  Order.find()
    .sort({ createdAt: -1 })
    .populate("userId", "username email tel")
    │
    ▼
  return 200 + orders array
    │
    ▼
  catch(error) → next(error)
```

```
DECISION TREE:

  GET /api/orders/all (cookie: accessToken)
    │
    ├── authUser fails → 401
    ├── authAdmin fails → 403
    │
    └── authAdmin passes
         │
         ├── find error → next(error)
         │
         └── success → 200 + orders[]
```

---

### getOrder — GET /api/orders/:orderId

```
FLOW CHART:

  START: GET /api/orders/:orderId (authUser)
    │
    ▼
  validate orderId format
    ├── invalid ObjectId → 400
    │
    ▼
  Order.findById(orderId).populate("userId", "username email tel")
    ├── not found → 404
    │
    ▼
  return 200 + order
    │
    ▼
  catch(error) → next(error)
```

```
DECISION TREE:

  GET /api/orders/:orderId (cookie: accessToken)
    │
    ├── authUser fails → 401
    │
    └── authUser passes
         │
         ├── invalid orderId → 400
         │
         └── valid orderId
              │
              ├── order not found → 404
              │
              └── order found → 200 + order data
```

---

### updateOrder — PUT /api/orders/:orderId

```
FLOW CHART:

  START: PUT /api/orders/:orderId (authUser)
    │
    ▼
  [รับ body: status?, deliveryAddress?, shippingFee?, paymentMethod?]
    │
    ▼
  validate orderId format → not ObjectId → 400
    │
    ▼
  START TRANSACTION (session)
    │
    ▼
  Order.findById(orderId).session(session)
    ├── not found → abort, 404
    │
    ▼
  previousStatus = order.status
    │
    ▼
  apply metadata updates (deliveryAddress, paymentMethod, shippingFee)
    │
    ▼
  status && status !== previousStatus?
    │
  ┌─┴────────────────────────────────────────────┐
  │                                              │
  ▼                                              ▼
 status เปลี่ยน (valid transition)          status ไม่เปลี่ยน
  │                                              │
  ├── Pending → Paid:                            │
  │   for each item:                             │
  │   Product.findOneAndUpdate(                  │
  │     { _id, quantity: {$gte: item.qty} },     │
  │     {$inc: {quantity: -item.qty}}            │
  │   )                                          │
  │   └── null → abort (stock ไม่พอ)             │
  │                                              │
  ├── Paid → Canceled:                           │
  │   for each item:                             │
  │   Product.findByIdAndUpdate(                 │
  │     {$inc: {quantity: +item.qty}}            │
  │   )  ⬅ คืน stock                            │
  │                                              │
  ├── Pending → Canceled:                        │
  │   ⬅ ไม่ต้องทำอะไร (stock ปลดล็อคอัตโนมัติ)  │
  │                                              │
  ├── Paid → Pending: ❌ abort ❌                │
  ├── Canceled → Pending: ❌ abort ❌            │
  │                                              │
  ▼                                              │
  order.status = status                          │
  await order.save({ session })                  │
  COMMIT TRANSACTION                             │
    │                                            │
  return 200                                     │
    │                                            ▼
    ▼                                          (ไม่มี status change)
  catch(error) → abortTransaction               return 200
    → next(error)
```

```
DECISION TREE:

  PUT /api/orders/:orderId (cookie: accessToken)
    │
    ├── authUser fails → 401
    │
    └── authUser passes
         │
         ├── invalid orderId → 400
         │
         └── valid orderId
              │
              ├── order not found → 404
              │
              └── order found
                   │
                   ├── no status change → 200 (update metadata only)
                   │
                   └── status change requested
                        │
                        ├── Pending → Paid
                        │    ├── stock พอทุก item → save → commit → 200
                        │    └── stock ไม่พอ item ใด → abort → 400
                        │
                        ├── Pending → Canceled → save → commit → 200
                        │
                        ├── Paid → Canceled
                        │    ├── save + คืน stock → commit → 200
                        │    └── error → abort → next(error)
                        │
                        ├── Paid → Pending → abort → 400 ❌
                        │
                        └── Canceled → Pending → abort → 400 ❌
```
