# คู่มือ Backend Group 5 — ไฟล์ 5: Cart Module & Stock Utils

> คู่มือนี้มีทั้งหมด 4 ส่วน — อ่านตามความต้องการได้เลย
> 
> **📖 วิธีการอ่านไฟล์นี้:**
> 
> | ส่วน | เนื้อหา | เหมาะกับ |
> |------|--------|---------|
> | **ส่วนที่ 1 — อธิบายโค้ด** | อ่านโค้ดทีละบรรทัด + เหตุผล | มือใหม่ อ่านก่อน |
> | **ส่วนที่ 2 — API Reference** | ตัวอย่าง request/response, curl test | คนเริ่มคล่อง |
> | **ส่วนที่ 3 — Code Deep Dive** | Input → Step-by-step → Output | คนอยากเข้าใจลึก |
> | **ส่วนที่ 4 — Function Flow Charts** | ภาพรวม workflow + decision tree | คนอยากเห็นภาพ |

---

## `src/utils/stock.utils.js` — ระบบตรวจ Stock

> อธิบายก่อนเพราะ cart controller ใช้ฟังก์ชันนี้ตลอด

### ทำไมต้องมีฟังก์ชันนี้?

ปัญหา: สมมติมีสินค้าเหลือ 5 ชิ้น
- User A ใส่ 4 ชิ้นในตะกร้า (ยังไม่ checkout)
- User B พยายามใส่ 3 ชิ้นในตะกร้า

ถ้าเช็คแค่ `product.quantity = 5` → User B จะใส่ได้ → รวมกันเกิน 5 → ปัญหา!

**วิธีแก้:** นับรวม "ของที่ถูกจองไว้แล้ว" ทั้งในตะกร้าและ pending orders

```js
import mongoose from "mongoose";
import { Cart } from "../modules/carts/cart.model.js";
```

```js
export const getGlobalUnitsReserved = async (productId) => {
  try {
    const prodId = new mongoose.Types.ObjectId(productId);
```
- แปลง `productId` (string) เป็น MongoDB ObjectId object
- จำเป็นเพราะ aggregate pipeline ต้องการ ObjectId ไม่ใช่ string

```js
    const cartResult = await Cart.aggregate([
      { $unwind: "$items" },
```
- `$unwind` = "แตก" array — เปลี่ยน 1 document ที่มี items array 3 อัน → เป็น 3 document แยกกัน
- เหตุผล: เพื่อให้ `$match` กรองทีละ item ได้

```js
      { $match: { "items.productId": prodId } },
```
- `$match` = กรองเฉพาะ item ที่เป็นสินค้านี้
- `"items.productId"` = เข้าถึง nested field หลัง unwind

```js
      { $group: { _id: null, total: { $sum: "$items.quantity" } } },
    ]);
```
- `$group` = รวมกลุ่ม
- `_id: null` = รวมทุกอันเป็นกลุ่มเดียว (ไม่แยกกลุ่ม)
- `total: { $sum: "$items.quantity" }` = รวม quantity ทั้งหมดของสินค้านี้ข้ามทุกตะกร้า

```js
    const heldInCarts = cartResult.length > 0 ? cartResult[0].total : 0;
```
- `cartResult` = array ผลลัพธ์ — ถ้าไม่มีใครมีสินค้านี้ในตะกร้า → array ว่าง
- `cartResult.length > 0 ? cartResult[0].total : 0` = ถ้ามีผลลัพธ์ → เอา total, ถ้าไม่มี → 0

```js
    const orderResult = await mongoose
      .model("Order")
      .aggregate([
        { $match: { status: "Pending" } },
```
- คราวนี้นับใน Order collection
- กรองเฉพาะ status "Pending" — Paid และ Canceled ไม่ต้องนับ เพราะ:
  - Paid = stock ถูกตัดไปแล้ว (ไม่จองอีก)
  - Canceled = ยกเลิกแล้ว (ไม่จอง)

```js
        { $unwind: "$items" },
        { $match: { "items.productId": prodId } },
        { $group: { _id: null, total: { $sum: "$items.quantity" } } },
      ]);
    const heldInPendingOrders =
      orderResult.length > 0 ? orderResult[0].total : 0;
```
- logic เดียวกับ cartResult แต่นับใน Order แทน

```js
    return heldInCarts + heldInPendingOrders;
```
- คืนค่าจำนวนรวมที่ถูก "จอง" ไว้ทั้งหมดในระบบ
- ตัวเรียกใช้จะนำค่านี้ไปคำนวณต่อ:
  `realAvailableStock = product.quantity - (globalUnitsReserved - currentUserCart)`

```js
  } catch (error) {
    console.error("Error calculating global reserved units:", error);
    throw error;
  }
};
```
- throw error ออกไป เพื่อให้ controller ที่เรียกใช้จัดการเอง

---

## `src/modules/carts/cart.model.js`

```js
import mongoose from "mongoose";

const cartSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
```
- `unique: true` บน `userId` = 1 user มีได้แค่ 1 cart เท่านั้น
- ถ้าพยายามสร้าง cart ที่ 2 → MongoDB throw 11000 error

```js
    items: [
      {
        productId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
          required: true,
        },
        quantity: {
          type: Number,
          required: true,
          default: 1,
          min: [0, "Quantity can not be negative"],
        },
```
- `min: [0, "..."]` = validation — ห้ามต่ำกว่า 0
- format `[value, message]` = กำหนด error message เอง ถ้าไม่ผ่าน

```js
        price: { type: Number, required: true },
        name: { type: String },
        imageUrl: { type: String },
      },
    ],
```
- เก็บ `price`, `name`, `imageUrl` ไว้ใน cart item ด้วย (denormalization)
- เหตุผล: ถ้า admin แก้ราคาสินค้าทีหลัง ราคาในตะกร้าจะยังเป็นราคาเดิม
- และแสดงในตะกร้าได้เร็วโดยไม่ต้อง populate ทุกครั้ง

```js
  },
  { timestamps: true },
);
```

```js
cartSchema.index({ updatedAt: 1 }, { expireAfterSeconds: 86400 });
```
- สร้าง **TTL Index** (Time To Live)
- MongoDB จะลบ document อัตโนมัติเมื่อ `updatedAt` เก่ากว่า 86400 วินาที (= 24 ชั่วโมง)
- ทำให้ตะกร้าที่ไม่ถูกแตะ 24 ชั่วโมงหายไปเอง → ประหยัด DB space
- ทุกครั้งที่ add/edit item → `updatedAt` อัปเดต → นับ 24 ชั่วโมงใหม่

```js
export const Cart = mongoose.model("Cart", cartSchema);
```

---

## `src/modules/carts/cart.controller.js`

### `addToCart` — เพิ่มสินค้าเข้าตะกร้า

```js
export const addToCart = async (req, res, next) => {
  const { productId, quantity = 1 } = req.body || {};
```
- `quantity = 1` = ถ้าไม่ส่ง quantity มา → ใช้ 1 เป็นค่า default

```js
  if (!productId) {
    return res
      .status(400)
      .json({ success: false, message: "Product ID is required!" });
  }

  if (!Number.isInteger(quantity) || quantity < 1) {
    return res
      .status(400)
      .json({ success: false, message: "Quantity must be a positive integer" });
  }
```
- `Number.isInteger()` = ตรวจว่าเป็น integer จริงๆ ไม่ใช่ 1.5
- `quantity < 1` = ต้องมากกว่า 0

```js
  try {
    const userId = req.user?.userId;

    const product = await Product.findById(productId);
    if (!product || !product.isActive) {
      return res
        .status(404)
        .json({ success: false, message: "Product not found or inactive!" });
    }
```
- ตรวจทั้ง "มีสินค้านี้ไหม" และ "active ไหม" ในเงื่อนไขเดียว

```js
    let cart = await Cart.findOne({ userId });
    if (!cart) {
      cart = new Cart({ userId, items: [] });
    }
```
- ถ้า user ยังไม่มีตะกร้า → สร้างใหม่
- ใช้ `new Cart()` ไม่ใช่ `Cart.create()` เพราะยังไม่บันทึก — จะแก้ก่อนแล้วค่อย save

```js
    const existingItem = cart.items.find(
      (item) => item.productId.toString() === productId,
    );
    const currentInCart = existingItem ? existingItem.quantity : 0;
```
- หาว่าสินค้านี้อยู่ในตะกร้าอยู่แล้วไหม
- `.toString()` = แปลง ObjectId เป็น string เพื่อเทียบกับ string `productId`
- `currentInCart` = จำนวนที่ user นี้มีอยู่แล้วในตะกร้า

```js
    const globalUnitsHeld = await getGlobalUnitsReserved(productId);
    const totalReservedByOthers = globalUnitsHeld - currentInCart;
    const realAvailableStock = product.quantity - totalReservedByOthers;
```
- **Logic สำคัญ:**
  - `globalUnitsHeld` = รวมที่ทุกคนจองไว้ (รวม user นี้ด้วย)
  - `totalReservedByOthers` = ลบของ user นี้ออก → เหลือที่คนอื่นจอง
  - `realAvailableStock` = stock จริง - ของที่คนอื่นจอง = เหลือให้ user นี้

```js
    if (realAvailableStock < quantity) {
      return res.status(400).json({
        success: false,
        message: `Cannot add to cart. Only ${Math.max(0, realAvailableStock)} units are available...`,
      });
    }
```
- `Math.max(0, realAvailableStock)` = กัน negative number ในข้อความ (กรณี stock น้อยมาก)

```js
    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      cart.items.push({
        productId,
        quantity,
        price: product.price,
        name: product.productname,
        imageUrl: product.imageUrl,
      });
    }
```
- ถ้าสินค้าอยู่ในตะกร้าแล้ว → เพิ่มจำนวน
- ถ้ายังไม่มี → เพิ่ม item ใหม่พร้อมบันทึกราคา/ชื่อ ณ ตอนนั้น

```js
    await cart.save();

    const updatedCart = await Cart.findById(cart._id).populate("items.productId");
```
- `.populate("items.productId")` = แทนที่ ObjectId ด้วยข้อมูล Product เต็ม ๆ
- ทำให้ response มีข้อมูล product ครบ ไม่ใช่แค่ ID

```js
    return res.status(200).json({
      success: true,
      message: "Item added to cart successfully!",
      data: updatedCart,
    });
```

---

### `updateCartQuantity` — เพิ่ม/ลดจำนวน (Delta)

```js
export const updateCartQuantity = async (req, res, next) => {
  let { productId } = req.params;
  const { quantity } = req.body;

  if (typeof productId === "string") {
    productId = productId.replace(/['"]+/g, "").trim();
  }
```
- กำจัด quote (`"` หรือ `'`) ที่อาจติดมากับ productId ใน URL
- เช่น URL `/quantity/"64abc123"` → แก้เป็น `64abc123`
- ป้องกัน edge case จาก frontend ที่ส่ง ID มีเครื่องหมายคำพูดติดมา

```js
  if (!mongoose.Types.ObjectId.isValid(productId)) {
    return res
      .status(400)
      .json({ success: false, message: "Invalid Product ID format!" });
  }
```
- validate ว่า productId เป็น MongoDB ObjectId format ที่ถูกต้อง
- ป้องกัน CastError — ดีกว่าให้ error handler จัดการ เพราะ message ชัดกว่า

```js
  if (!Number.isInteger(quantity) || quantity === 0) {
    return res.status(400).json({
      success: false,
      message: "Quantity modification must be a non-zero integer",
    });
  }
```
- Delta ต้องไม่ใช่ 0 (ถ้าส่ง 0 มา ไม่มีความหมาย)
- ส่ง +1 = เพิ่ม 1, ส่ง -3 = ลด 3

```js
    const itemIndex = cart.items.findIndex((item) => {
      const idToCompare =
        item.productId && item.productId._id
          ? item.productId._id
          : item.productId;
      return idToCompare.toString() === productId.toString();
    });
```
- ค้นหา index ของ item ในตะกร้า
- ตรวจว่า `productId` ถูก populate หรือยัง:
  - ถ้า populate แล้ว → `item.productId` จะเป็น object → ต้องใช้ `item.productId._id`
  - ถ้ายังไม่ populate → `item.productId` จะเป็น ObjectId โดยตรง
- `.toString()` ทั้งสองฝั่งเพื่อเทียบ string กับ string

```js
    if (itemIndex === -1 && quantity < 0) {
      return res.status(400).json({
        success: false,
        message: "Cannot reduce item quantity; item is not in cart!",
      });
    }
```
- ถ้าสินค้าไม่อยู่ในตะกร้า และจะลด (-) → error
- ถ้าสินค้าไม่อยู่ในตะกร้าแต่จะเพิ่ม (+) → เพิ่มเป็น item ใหม่ได้

```js
    let targetQuantity = quantity;
    if (itemIndex > -1) {
      targetQuantity = cart.items[itemIndex].quantity + quantity;
    }
```
- คำนวณ quantity เป้าหมาย = ของเดิม + delta
- ถ้าไม่มีอยู่ในตะกร้า → targetQuantity = quantity (delta นั้นเลย)

```js
    if (targetQuantity < 0) {
      return res
        .status(400)
        .json({ success: false, message: "Quantity cannot be less than 0" });
    }
```
- ป้องกันจำนวนติดลบ เช่น มี 2 ชิ้น ลด 5 → ไม่ได้

```js
    // Global Stock Allocation Logic for Additions
    if (quantity > 0) {
      const currentInCart = itemIndex > -1 ? cart.items[itemIndex].quantity : 0;
      const globalUnitsHeld = await getGlobalUnitsReserved(productId);
      const totalReservedByOthers = globalUnitsHeld - currentInCart;
      const realAvailableStock = product.quantity - totalReservedByOthers;

      if (realAvailableStock < quantity) {
        return res.status(400).json({ ... });
      }
    }
```
- ตรวจ stock เฉพาะตอนเพิ่ม (quantity > 0)
- ตอนลดไม่ต้องตรวจ เพราะการลดไม่เอา stock เพิ่ม

```js
    if (itemIndex > -1) {
      if (targetQuantity === 0) {
        cart.items.splice(itemIndex, 1);
      } else {
        cart.items[itemIndex].quantity = targetQuantity;
      }
    } else {
      cart.items.push({ productId, quantity, price: product.price, ... });
    }
```
- `splice(itemIndex, 1)` = ลบ 1 element ออกจาก array ที่ position นั้น
- ถ้า targetQuantity = 0 → ลบออกจากตะกร้า (ไม่เก็บ item ที่มี quantity 0)

---

### `getCart` — ดูตะกร้า

```js
export const getCart = async (req, res, next) => {
  try {
    const userId = req.user?.userId;
    const foundCart = await Cart.findOne({ userId }).populate("items.productId");
```
- `.populate("items.productId")` = แทนที่ productId ด้วยข้อมูล Product เต็ม ๆ

```js
    if (!foundCart || foundCart.items.length === 0) {
      return res.status(200).json({
        success: true,
        message: "Cart is empty!",
        data: { userId, items: [] },
      });
    }
```
- คืน 200 ไม่ใช่ 404 เพราะตะกร้าว่างไม่ใช่ error

```js
    const initialLength = foundCart.items.length;
    foundCart.items = foundCart.items.filter((item) => item.productId !== null);

    if (foundCart.items.length !== initialLength) {
      await foundCart.save();
    }
```
- **Auto-cleanup:** กรอง item ที่ product ถูกลบออกจาก DB จริง ๆ
- หลัง populate ถ้า product ถูกลบ → `item.productId` จะเป็น `null`
- ถ้ามีการลบ item → save ทันที อัปเดต DB

---

### `clearCart` — ล้างตะกร้าทั้งหมด

```js
export const clearCart = async (req, res, next) => {
  try {
    const userId = req.user?.userId;
    const cart = await Cart.findOne({ userId });

    if (!cart) {
      return res.status(200).json({
        success: true,
        message: "Cart is empty!",
        data: { userId, items: [] },
      });
    }

    cart.items = [];
    await cart.save();
```
- ตั้ง `items` เป็น array ว่าง แล้ว save
- ไม่ลบ Cart document ทั้งอัน — เก็บ document ไว้ใช้ต่อ
- `updatedAt` จะอัปเดต → นับ TTL 24 ชั่วโมงใหม่

---

### `editCartItem` — ตั้งจำนวนตรง ๆ (Absolute)

```js
export const editCartItem = async (req, res, next) => {
  const { productId, quantity } = req.body || {};

  if (!productId || quantity === undefined) {
    return res.status(400).json({ ... });
  }

  const targetQuantity = Number(quantity);
  if (isNaN(targetQuantity) || targetQuantity < 0) {
    return res.status(400).json({ ... });
  }
```
- `Number(quantity)` = แปลงให้แน่ใจว่าเป็น number (กรณีส่งมาเป็น string "5")
- `isNaN()` = ตรวจว่าแปลงเป็นตัวเลขได้ไหม

```js
    const itemIndex = cart.items.findIndex(
      (item) => item.productId.toString() === productId.toString(),
    );
    const currentInCart = itemIndex > -1 ? cart.items[itemIndex].quantity : 0;

    if (targetQuantity > currentInCart) {
      const quantityRequestedDifference = targetQuantity - currentInCart;
      const globalUnitsHeld = await getGlobalUnitsReserved(productId);
      const totalReservedByOthers = globalUnitsHeld - currentInCart;
      const realAvailableStock = product.quantity - totalReservedByOthers;

      if (realAvailableStock < quantityRequestedDifference) {
        return res.status(400).json({ ... });
      }
    }
```
- ตรวจ stock เฉพาะตอนที่ **เพิ่ม** จำนวน (targetQuantity > currentInCart)
- `quantityRequestedDifference` = ต้องการเพิ่มอีกกี่ชิ้น → ตรวจว่า stock พอไหม

```js
    if (itemIndex > -1) {
      if (targetQuantity === 0) {
        cart.items.splice(itemIndex, 1);  // ลบออกจากตะกร้า
      } else {
        cart.items[itemIndex].quantity = targetQuantity;  // ตั้งค่าตรง ๆ
      }
    } else {
      if (targetQuantity > 0) {
        cart.items.push({ productId, quantity: targetQuantity, ... });
      }
    }
```
- ถ้า item ไม่มีในตะกร้าและส่ง 0 มา → ไม่ทำอะไร (ไม่เพิ่ม item ที่มี 0)

---

### `removeCartItem` — ลบสินค้าออกจากตะกร้า

```js
export const removeCartItem = async (req, res, next) => {
  const { productId } = req.body;

  if (!productId) { ... }

  if (!mongoose.Types.ObjectId.isValid(productId)) { ... }

  try {
    const userId = req.user?.userId;

    const cart = await Cart.findOneAndUpdate(
      { userId },
      {
        $pull: { items: { productId: new mongoose.Types.ObjectId(productId) } },
      },
      { returnDocument: "after" },
    );
```
- `findOneAndUpdate()` = ค้นหาและ update ใน operation เดียว (atomic)
- `$pull` = MongoDB operator สำหรับลบ element ออกจาก array ตาม condition
- `new mongoose.Types.ObjectId(productId)` = แปลง string เป็น ObjectId ก่อน compare
- `returnDocument: "after"` = คืน document หลัง update (ไม่ใช่ก่อน)
- วิธีนี้ดีกว่า find แล้ว splice แล้ว save เพราะเป็น atomic operation เดียว → ปลอดภัยกว่า

```js
    if (!cart) {
      return res
        .status(404)
        .json({ success: false, message: "Cart not found!" });
    }

    const updatedCart = await Cart.findById(cart._id).populate("items.productId");

    return res.status(200).json({ ... });
```
- query อีกรอบเพื่อ populate → คืน data ที่มีข้อมูล product เต็ม

---

### 📋 API Reference — Cart Endpoints

#### เพิ่มสินค้าในตะกร้า — POST /api/carts

**Request body:**
```json
{
  "productId": "64abc123...",
  "quantity": 2
}
```

**Response (200) — สำเร็จ:**
```json
{
  "success": true,
  "message": "Item added to cart successfully!",
  "data": {
    "_id": "cartId...",
    "userId": "userId...",
    "items": [
      {
        "productId": { "_id": "64abc...", "productname": "ข้าวผัดกระเพราไก่", "price": 55 },
        "quantity": 2,
        "price": 55,
        "name": "ข้าวผัดกระเพราไก่"
      }
    ]
  }
}
```

**Error (400) — stock ไม่พอ:**
```json
{
  "success": false,
  "message": "Cannot add to cart. Only 1 units are available currently. Please reduce quantity or choose another product."
}
```

#### ดูตะกร้า — GET /api/carts

**Response (200) — ตะกร้าว่าง:**
```json
{
  "success": true,
  "message": "Cart is empty!",
  "data": { "userId": "...", "items": [] }
}
```

#### เพิ่ม/ลดจำนวน (delta) — PATCH /api/carts/quantity/:productId

**Request body (เพิ่ม 1 ชิ้น):**
```json
{ "quantity": 1 }
```

**Request body (ลด 2 ชิ้น):**
```json
{ "quantity": -2 }
```

#### ตั้งจำนวนตรงๆ — PUT /api/carts

**Request body:**
```json
{ "productId": "64abc...", "quantity": 5 }
```
(ตั้งเป็น 5 ชิ้นเลย)

#### ลบสินค้าออกจากตะกร้า — POST /api/carts/remove

**Request body:**
```json
{ "productId": "64abc..." }
```

#### ล้างตะกร้า — DELETE /api/carts

ไม่ต้องส่ง body

### 🔄 Sequence Diagram — แก้ปัญหายังไงไม่ให้ oversell

```
User A (ใส่ 4 ชิ้น)          Backend                        MongoDB
        │                       │                              │
        │ POST /api/carts       │                              │
        │ { productId: "P1",    │                              │
        │   quantity: 4 }       │                              │
        │──────────────────────>│                              │
        │                       │ getGlobalUnitsReserved("P1") │
        │                       │─────────────────────────────>│
        │                       │  นับ Cart.items.productId=P1 │
        │                       │  + Order.status=Pending      │
        │                       │<───── globalUnitsHeld = 0 ───│
        │                       │                              │
        │                       │ realAvailableStock = 5 - 0   │
        │                       │ = 5 ✅ พอ → add 4 ชิ้น       │
        │                       │                              │
        │<──── 200 OK ──────────│                              │
        │                       │                              │
User B (ใส่ 3 ชิ้น)          Backend                        MongoDB
        │                       │                              │
        │ POST /api/carts       │                              │
        │ { productId: "P1",    │                              │
        │   quantity: 3 }       │                              │
        │──────────────────────>│                              │
        │                       │ getGlobalUnitsReserved("P1") │
        │                       │─────────────────────────────>│
        │                       │  นับ Cart.items.productId=P1 │
        │                       │  → เจอ User A มี 4 ชิ้น     │
        │                       │<───── globalUnitsHeld = 4 ───│
        │                       │                              │
        │                       │ totalReservedByOthers = 4-0  │
        │                       │ = 4                          │
        │                       │ realAvailableStock = 5-4 = 1 │
        │                       │ ❌ ไม่พอ (ต้องการ 3)         │
        │                       │                              │
        │<──── 400 Error ───────│                              │
        │ "Only 1 units         │                              │
        │  available"           │                              │
```

### 🧪 ทดสอบด้วย curl

```bash
# 1. ดูสินค้าที่มี stock ก่อน
curl "http://localhost:3000/api/products?limit=5" | json_pp

# 2. ล็อกอิน (บันทึก cookie)
curl -X POST http://localhost:3000/api/users/login \
  -H "Content-Type: application/json" \
  -c cookies.txt \
  -d '{"email":"test@test.com","password":"pass1234"}'

# 3. เพิ่มสินค้าเข้าตะกร้า
curl -X POST http://localhost:3000/api/carts \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{"productId":"ใส่IDสินค้าจริง","quantity":2}'

# 4. ดูตะกร้า
curl http://localhost:3000/api/carts -b cookies.txt

# 5. เพิ่มจำนวน
curl -X PATCH "http://localhost:3000/api/carts/quantity/ใส่IDสินค้าจริง" \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{"quantity":1}'

# 6. ล้างตะกร้า
curl -X DELETE http://localhost:3000/api/carts -b cookies.txt
---

### 🔍 Code Deep Dive — อินพุต → เอาต์พุต ทุกฟังก์ชัน

### addToCart — POST /api/carts

#### ✅ Scenario: สินค้าปกติ (stock พอ)

**Input ที่ frontend ส่ง:**
POST /api/carts
Cookie: accessToken=eyJhbGci...
Body: { "productId": "64abc123...", "quantity": 2 }

**ทีละบรรทัด:**

บรรทัดที่ 1: `const { productId, quantity = 1 } = req.body || {};`
→ productId = "64abc123...", quantity = 2

บรรทัดที่ 2: `if (!productId) { ... }`
→ productId = "64abc123..." → truthy → ไม่เข้า if ✅

บรรทัดที่ 3: `if (!Number.isInteger(quantity) || quantity < 1) { ... }`
→ Number.isInteger(2) = true, 2 < 1 = false → ไม่เข้า if ✅

บรรทัดที่ 4: `const userId = req.user?.userId;`
→ userId = "65def456..." (จาก JWT token ใน cookie)

บรรทัดที่ 5: `const product = await Product.findById(productId);`
→ MongoDB query: `db.products.findOne({ _id: ObjectId("64abc123...") })`
→ product = {
    _id: ObjectId("64abc123..."),
    productname: "ข้าวผัดกระเพราไก่",
    price: 55,
    quantity: 50,
    isActive: true
  }

บรรทัดที่ 6: `if (!product || !product.isActive) { ... }`
→ product exists ✅, product.isActive = true ✅ → ไม่เข้า if

บรรทัดที่ 7: `let cart = await Cart.findOne({ userId });`
→ MongoDB query: `db.carts.findOne({ userId: ObjectId("65def456...") })`
→ cart = null (ยังไม่มีตะกร้า)

บรรทัดที่ 8: `if (!cart) { cart = new Cart({ userId, items: [] }); }`
→ cart = { userId: "65def456...", items: [] } (document ใหม่ใน RAM ยังไม่ save)

บรรทัดที่ 9: `const existingItem = cart.items.find(...)`
→ cart.items = [] → existingItem = undefined

บรรทัดที่ 10: `const currentInCart = existingItem ? existingItem.quantity : 0;`
→ currentInCart = 0

บรรทัดที่ 11-13: Global stock check
→ getGlobalUnitsReserved("64abc123...") → heldInCarts = 3, heldInPendingOrders = 2
→ globalUnitsHeld = 5
→ totalReservedByOthers = 5 - 0 = 5
→ realAvailableStock = 50 - 5 = 45
→ 45 >= 2 → stock พอ ✅

บรรทัดที่ 14: `cart.items.push({ productId, quantity: 2, price: 55, name: "ข้าวผัดกระเพราไก่" })`
→ cart.items = [{ productId: "64abc123...", quantity: 2, price: 55, name: "ข้าวผัดกระเพราไก่", imageUrl: undefined }]

บรรทัดที่ 15: `await cart.save();`
→ MongoDB saves the cart document

**Response ที่ frontend ได้รับ:**
```json
{
  "success": true,
  "message": "Item added to cart successfully!",
  "data": {
    "userId": "65def456...",
    "items": [{
      "productId": { "_id": "64abc123...", "productname": "ข้าวผัดกระเพราไก่", "price": 55, ... },
      "quantity": 2,
      "price": 55,
      "name": "ข้าวผัดกระเพราไก่"
    }]
  }
}
```

#### ❌ Scenario Error: stock ไม่พอ

Input: quantity = 10, product.quantity = 5, คนอื่นจองไว้แล้ว 3

→ realAvailableStock = 5 - 3 = 2
→ 2 < 10 → เข้า if error

Response (400):
```json
{
  "success": false,
  "message": "Cannot add to cart. Only 2 units are available (others are locked in user carts)."
}
```

#### ❌ Scenario Error: productId ไม่ถูกต้อง

Input: productId = undefined

Response (400):
```json
{
  "success": false,
  "message": "Product ID is required!"
}
```

#### ❌ Scenario Error: quantity = 0

Input: { "productId": "64abc123...", "quantity": 0 }

→ Number.isInteger(0) = true, 0 < 1 = true → เข้า if

Response (400):
```json
{
  "success": false,
  "message": "Quantity must be a positive integer"
}
```

#### Flow Diagram for addToCart:

```
Frontend                          Backend                          MongoDB
   │                                │                                │
   │ POST /api/carts                │                                │
   │ { productId, quantity: 2 }     │                                │
   │ Cookie: accessToken=xxx        │                                │
   │──────────────────────────────>│                                │
   │                                │                                │
   │                                │ 1. authUser middleware         │
   │                                │    jwt.verify(token)           │
   │                                │    req.user = { userId, role } │
   │                                │                                │
   │                                │ 2. validate input              │
   │                                │    productId? ✅  qty>0? ✅    │
   │                                │                                │
   │                                │ 3. Product.findById(productId) │
   │                                │──────────────────────────────>│
   │                                │<─── { price: 55, qty: 50 } ───│
   │                                │                                │
   │                                │ 4. Cart.findOne({ userId })    │
   │                                │──────────────────────────────>│
   │                                │<─── null (no cart yet) ───────│
   │                                │                                │
   │                                │ 5. getGlobalUnitsReserved()    │
   │                                │──────────────────────────────>│
   │                                │<─── reserved = 5 ─────────────│
   │                                │                                │
   │                                │ 6. realAvailableStock          │
   │                                │    = 50 - (5 - 0) = 45        │
   │                                │    45 >= 2 ✅                  │
   │                                │                                │
   │                                │ 7. cart.items.push({...})     │
   │                                │    จากนั้น cart.save()         │
   │                                │──────────────────────────────>│
   │                                │                                │
   │<── 200 + cart data ───────────│                                │
```

---

### updateCartQuantity — PATCH /api/carts/quantity/:productId

#### ✅ Scenario: เพิ่มจำนวนสินค้า (+2)

**Input ที่ frontend ส่ง:**
PATCH /api/carts/quantity/64abc123...
Cookie: accessToken=eyJhbGci...
Body: { "quantity": 2 }

**ทีละบรรทัด:**

บรรทัดที่ 1: `let { productId } = req.params; const { quantity } = req.body;`
→ productId = "64abc123...", quantity = 2

บรรทัดที่ 2-4: `productId = productId.replace(/['"]+/g, "").trim();`
→ "64abc123..." → ไม่มี quote → ได้ค่าเดิม ✅

บรรทัดที่ 5: `if (!mongoose.Types.ObjectId.isValid(productId)) { ... }`
→ "64abc123..." เป็น ObjectId ที่ valid → ไม่เข้า if ✅

บรรทัดที่ 6: `if (!Number.isInteger(quantity) || quantity === 0) { ... }`
→ Number.isInteger(2) = true, 2 !== 0 → ไม่เข้า if ✅

สมมติ: user มี cart อยู่แล้ว, มี item นี้อยู่ 1 ชิ้น

บรรทัดที่ 7: `const cart = await Cart.findOne({ userId }).populate("items.productId");`
→ cart.items = [{ productId: { _id: ObjectId("64abc123..."), ... }, quantity: 1, price: 55, name: "ข้าวผัดกระเพราไก่" }]

บรรทัดที่ 8-12: `itemIndex = cart.items.findIndex(...)`
→ itemIndex = 0 (เจอ item แรก)

บรรทัดที่ 13: `if (itemIndex === -1 && quantity < 0) { ... }`
→ itemIndex = 0 → ไม่เข้า if ✅

บรรทัดที่ 14-17: `targetQuantity = cart.items[0].quantity + quantity`
→ targetQuantity = 1 + 2 = 3

บรรทัดที่ 18-22: `if (targetQuantity < 0) { ... }`
→ 3 >= 0 → ไม่เข้า if ✅

บรรทัดที่ 23-31: Global stock check (quantity > 0)
→ currentInCart = 1
→ getGlobalUnitsReserved("64abc123...") → 7 (ทั้งระบบ)
→ totalReservedByOthers = 7 - 1 = 6
→ realAvailableStock = 50 - 6 = 44
→ 44 >= 2 → stock พอ ✅

บรรทัดที่ 32-40: `itemIndex > -1 → cart.items[0].quantity = 3`

บรรทัดที่ 41: `await cart.save();`

**Response (200):**
```json
{
  "success": true,
  "message": "Cart updated successfully!",
  "data": {
    "items": [{
      "productId": { "_id": "64abc123...", "productname": "ข้าวผัดกระเพราไก่", "price": 55 },
      "quantity": 3,
      "price": 55,
      "name": "ข้าวผัดกระเพราไก่"
    }]
  }
}
```

#### ✅ Scenario: ลดจำนวน (-1) จนเหลือ 0 → item ถูกลบ

Input: quantity = -1, มี 1 ชิ้นในตะกร้า

→ targetQuantity = 1 + (-1) = 0
→ quantity > 0? false → ข้าม stock check
→ targetQuantity === 0 → `cart.items.splice(itemIndex, 1)`

Response (200):
```json
{
  "success": true,
  "message": "Cart updated successfully!",
  "data": { "items": [] }
}
```

#### ❌ Scenario Error: delta = 0

Input: { "quantity": 0 }
→ Number.isInteger(0) = true, quantity === 0 → เข้า if

Response (400):
```json
{
  "success": false,
  "message": "Quantity modification must be a non-zero integer"
}
```

#### ❌ Scenario Error: stock ไม่พอตอนเพิ่ม

Input: quantity = 10, realAvailableStock = 2

→ 2 < 10 → เข้า if

Response (400):
```json
{
  "success": false,
  "message": "Cannot add to cart. Only 2 units are available (others are locked in user carts)."
}
```

---

### getCart — GET /api/carts

#### ✅ Scenario: มีสินค้าในตะกร้า 2 รายการ

**Input ที่ frontend ส่ง:**
GET /api/carts
Cookie: accessToken=eyJhbGci...

**ทีละบรรทัด:**

บรรทัดที่ 1: `const userId = req.user?.userId;`
→ userId = "65def456..."

บรรทัดที่ 2: `const foundCart = await Cart.findOne({ userId }).populate("items.productId");`
→ MongoDB query: `db.carts.findOne({ userId: ObjectId("65def456...") })`
→ หลัง populate:
```
foundCart.items = [
  {
    productId: { _id: "64abc123...", productname: "ข้าวผัดกระเพราไก่", price: 55, quantity: 50, isActive: true },
    quantity: 2,
    price: 55,
    name: "ข้าวผัดกระเพราไก่"
  },
  {
    productId: { _id: "64def789...", productname: "ต้มยำกุ้ง", price: 80, quantity: 30, isActive: true },
    quantity: 1,
    price: 80,
    name: "ต้มยำกุ้ง"
  }
]
```

บรรทัดที่ 3-7: `if (!foundCart || foundCart.items.length === 0) { ... }`
→ foundCart มี items 2 ชิ้น → ไม่เข้า if ✅

บรรทัดที่ 8: `const initialLength = foundCart.items.length;`
→ initialLength = 2

บรรทัดที่ 9: `foundCart.items = foundCart.items.filter((item) => item.productId !== null);`
→ productId ทุกตัวมีค่า → filter ไม่ตัดทิ้ง → items.length = 2

บรรทัดที่ 10-12: `if (foundCart.items.length !== initialLength) { ... }`
→ 2 !== 2 → false → ไม่ save (ไม่มีอะไรเปลี่ยน)

**Response (200):**
```json
{
  "success": true,
  "message": "Cart fetched successfully",
  "data": {
    "_id": "cartId...",
    "userId": "65def456...",
    "items": [
      { "productId": { "_id": "64abc123...", "productname": "ข้าวผัดกระเพราไก่", "price": 55, "quantity": 50 }, "quantity": 2, "price": 55, "name": "ข้าวผัดกระเพราไก่" },
      { "productId": { "_id": "64def789...", "productname": "ต้มยำกุ้ง", "price": 80, "quantity": 30 }, "quantity": 1, "price": 80, "name": "ต้มยำกุ้ง" }
    ]
  }
}
```

#### ✅ Scenario: ตะกร้าว่าง

→ `foundCart` มีค่า แต่ `foundCart.items.length === 0` → เข้า if

Response (200):
```json
{
  "success": true,
  "message": "Cart is empty!",
  "data": { "userId": "65def456...", "items": [] }
}
```

#### ✅ Scenario: Auto-cleanup — สินค้าถูกลบจาก DB

สมมติ item ที่ 2 (ต้มยำกุ้ง) ถูกลบจาก products collection

→ หลัง populate: item ที่ 2 จะมี `productId: null`
→ initialLength = 2
→ filter: `item.productId !== null` → ตัด item ที่ 2 ทิ้ง → items.length = 1
→ 1 !== 2 → true → `await foundCart.save()` (ลบ item ตายออกจาก DB)

---

### clearCart — DELETE /api/carts

#### ✅ Scenario: มีตะกร้าอยู่แล้ว

**Input ที่ frontend ส่ง:**
DELETE /api/carts
Cookie: accessToken=eyJhbGci...

**ทีละบรรทัด:**

บรรทัดที่ 1: `const userId = req.user?.userId;`
→ userId = "65def456..."

บรรทัดที่ 2: `const cart = await Cart.findOne({ userId });`
→ cart = { _id: "cartId...", userId: "65def456...", items: [ {...}, {...} ] }

บรรทัดที่ 3-7: `if (!cart) { ... }`
→ cart มีค่า → ไม่เข้า if ✅

บรรทัดที่ 8: `cart.items = [];`
→ cart.items = [] (array ว่าง)

บรรทัดที่ 9: `await cart.save();`
→ MongoDB saves: items = [], updatedAt = เวลาปัจจุบัน

**Response (200):**
```json
{
  "success": true,
  "message": "Cart cleared!",
  "data": { "userId": "65def456...", "items": [] }
}
```

หมายเหตุ: document ยังอยู่ ไม่ถูกลบ — ถ้ามี TTL จะนับ 24 ชั่วโมงใหม่จาก updatedAt

#### ✅ Scenario: ไม่มีตะกร้าอยู่แล้ว

→ `cart = null` → เข้า if

Response (200):
```json
{
  "success": true,
  "message": "Cart is empty!",
  "data": { "userId": "65def456...", "items": [] }
}
```

---

### editCartItem — PUT /api/carts

#### ✅ Scenario: ตั้งจำนวนตรง ๆ จาก 2 → 5 (เพิ่มขึ้น)

**Input ที่ frontend ส่ง:**
PUT /api/carts
Cookie: accessToken=eyJhbGci...
Body: { "productId": "64abc123...", "quantity": 5 }

**ทีละบรรทัด:**

บรรทัดที่ 1: `const { productId, quantity } = req.body || {};`
→ productId = "64abc123...", quantity = 5

บรรทัดที่ 2: `if (!productId || quantity === undefined) { ... }`
→ productId = "64abc123..." → truthy ✅, quantity = 5 → !== undefined ✅ → ไม่เข้า if

บรรทัดที่ 3: `const targetQuantity = Number(quantity);`
→ targetQuantity = 5

บรรทัดที่ 4: `if (isNaN(targetQuantity) || targetQuantity < 0) { ... }`
→ isNaN(5) = false, 5 < 0 = false → ไม่เข้า if ✅

สมมติ: มีสินค้านี้ในตะกร้าอยู่แล้ว 2 ชิ้น

บรรทัดที่ 5: `const cart = await Cart.findOne({ userId });`
→ cart.items = [{ productId: ObjectId("64abc123..."), quantity: 2, price: 55, name: "ข้าวผัดกระเพราไก่" }]

บรรทัดที่ 6: `itemIndex = cart.items.findIndex(...)`
→ itemIndex = 0

บรรทัดที่ 7: `currentInCart = cart.items[0].quantity = 2`

บรรทัดที่ 8-16: `targetQuantity (5) > currentInCart (2)` → true → ตรวจ stock
→ quantityRequestedDifference = 5 - 2 = 3
→ getGlobalUnitsReserved("64abc123...") → 8 (ทั้งระบบ)
→ totalReservedByOthers = 8 - 2 = 6
→ realAvailableStock = 50 - 6 = 44
→ 44 >= 3 → stock พอ ✅

บรรทัดที่ 17-23: `itemIndex > -1 (0)` → `cart.items[0].quantity = 5`

บรรทัดที่ 24: `await cart.save();`

**Response (200):**
```json
{
  "success": true,
  "message": "Cart item updated successfully",
  "data": {
    "items": [{
      "productId": { "_id": "64abc123...", "productname": "ข้าวผัดกระเพราไก่", "price": 55 },
      "quantity": 5,
      "price": 55,
      "name": "ข้าวผัดกระเพราไก่"
    }]
  }
}
```

#### ✅ Scenario: ตั้งจำนวนเป็น 0 → item ถูกลบ

Input: { "productId": "64abc123...", "quantity": 0 }

→ targetQuantity = 0
→ 0 > currentInCart = 2? false → ข้าม stock check
→ itemIndex > -1 → targetQuantity === 0 → `cart.items.splice(0, 1)`

Response (200):
```json
{
  "success": true,
  "message": "Cart item updated successfully",
  "data": { "items": [] }
}
```

#### ✅ Scenario: สินค้าไม่มีในตะกร้า → เพิ่มใหม่

Input: { "productId": "64abc123...", "quantity": 3 }

→ itemIndex = -1
→ targetQuantity (3) > 0 → `cart.items.push({ productId: "64abc123...", quantity: 3, price: 55, name: "ข้าวผัดกระเพราไก่" })`

#### ❌ Scenario Error: quantity = -1 (negative)

Input: { "productId": "64abc123...", "quantity": -1 }

→ targetQuantity = -1
→ isNaN(-1) = false, -1 < 0 = true → เข้า if

Response (400):
```json
{
  "success": false,
  "message": "Quantity must be higher than or equal to zero!"
}
```

---

### removeCartItem — POST /api/carts/remove

#### ✅ Scenario: ลบสินค้าที่มีอยู่

**Input ที่ frontend ส่ง:**
POST /api/carts/remove
Cookie: accessToken=eyJhbGci...
Body: { "productId": "64abc123..." }

**ทีละบรรทัด:**

บรรทัดที่ 1: `const { productId } = req.body;`
→ productId = "64abc123..."

บรรทัดที่ 2: `if (!productId) { ... }`
→ productId = "64abc123..." → truthy → ไม่เข้า if ✅

บรรทัดที่ 3: `if (!mongoose.Types.ObjectId.isValid(productId)) { ... }`
→ isValid("64abc123...") = true → ไม่เข้า if ✅

บรรทัดที่ 4: `const userId = req.user?.userId;`
→ userId = "65def456..."

บรรทัดที่ 5-10: `const cart = await Cart.findOneAndUpdate(...)`

MongoDB operation ที่เกิดขึ้น:
```
db.carts.findOneAndUpdate(
  { userId: ObjectId("65def456...") },
  { $pull: { items: { productId: ObjectId("64abc123...") } } },
  { returnDocument: "after" }
)
```

→ $pull จะลบ element ใน `items` array ที่มี `productId` ตรง
→ สมมติ items ก่อนลบ = [{ productId: "64abc123...", qty: 2 }, { productId: "99xyz...", qty: 1 }]
→ items หลังลบ = [{ productId: "99xyz...", qty: 1 }]

บรรทัดที่ 11-15: `if (!cart) { ... }`
→ cart มีค่า (document หลัง update) → ไม่เข้า if ✅

บรรทัดที่ 16: `const updatedCart = await Cart.findById(cart._id).populate("items.productId");`
→ query อีกรอบเพื่อ populate → response มีข้อมูล product เต็ม

**Response (200):**
```json
{
  "success": true,
  "message": "Item removed from cart successfully",
  "data": {
    "items": [{
      "productId": { "_id": "99xyz...", "productname": "ต้มยำกุ้ง", "price": 80 },
      "quantity": 1,
      "price": 80,
      "name": "ต้มยำกุ้ง"
    }]
  }
}
```

#### ❌ Scenario Error: ไม่มีตะกร้า

→ findOneAndUpdate คืน null (userId ไม่มี cart)

→ cart = null → เข้า if

Response (404):
```json
{
  "success": false,
  "message": "Cart not found!"
}
```

#### ❌ Scenario Error: productId ไม่ถูกต้อง

Input: { "productId": "invalid-id" }

→ ObjectId.isValid("invalid-id") = false → เข้า if

Response (400):
```json
{
  "success": false,
  "message": "Invalid Product ID format!"
}
```

---

## 🧭 Function Flow Charts — ภาพรวม workflow ทั้ง module

> แผนภาพการทำงานของแต่ละฟังก์ชัน — เห็นภาพรวมก่อนอ่าน detail

### addToCart — POST /api/carts

```
FLOW CHART:

  START: POST /api/carts (authUser middleware)
    │
    ▼
  [รับ body: productId, quantity (default=1)]
    │
    ▼
  validate input
    ├── !productId → 400 "Product ID is required!"
    ├── !Number.isInteger(quantity) → 400 "positive integer"
    └── quantity < 1 → 400 "positive integer"
    │
    ▼
  Product.findById(productId)
    ├── null → 404 (not found)
    └── !isActive → 404 (inactive)
    │
    ▼
  Cart.findOne({ userId })
    ├── null → new Cart({ userId, items: [] })
    └── found → use existing cart
    │
    ▼
  existingItem = cart.items.find(p => p.productId == productId)
    ├── found → currentInCart = existingItem.quantity
    └── not found → currentInCart = 0
    │
    ▼
  getGlobalUnitsReserved(productId)
    ├── heldInCarts (นับจากทุก Cart)
    └── heldInPendingOrders (นับจาก Order status=Pending)
    │
    ▼
  realAvailableStock = product.quantity - (globalUnitsHeld - currentInCart)
    │
  ┌─┴─────────────────┐
  ▼                    ▼
 stock < quantity    stock >= quantity
  │                    │
  ▼                    ▼
 400 error           existingItem?
 (stock ไม่พอ)         ├── yes → existingItem.quantity += quantity
                       └── no → cart.items.push({ productId, quantity, price, name, imageUrl })
                       │
                       ▼
                     cart.save()
                       │
                       ▼
                     Cart.findById().populate("items.productId")
                       │
                       ▼
                     return 200 + cart data
```

```
DECISION TREE:

  POST /api/carts (cookie: accessToken)
    │
    ├── authUser fails (token invalid / no cookie) → 401
    │
    └── authUser passes → req.user = { userId, role }
         │
         ├── input invalid (no productId / bad quantity) → 400
         │
         └── input valid
              │
              ├── product not found / inactive → 404
              │
              └── product active → check stock
                   │
                   ├── realAvailableStock < quantity → 400 "Cannot add to cart..."
                   │
                   └── realAvailableStock >= quantity → add/update cart item
                        │
                        ├── mongodb error → next(error) → 500
                        │
                        └── success → 200 + populated cart data
```

---

### updateCartQuantity — PATCH /api/carts/quantity/:productId

```
FLOW CHART:

  START: PATCH /api/carts/quantity/:productId (authUser)
    │
    ▼
  [รับ params: productId, body: quantity (delta)]
    │
    ▼
  Clean productId (trim, remove quotes)
    │
    ▼
  validate productId format (ObjectId.isValid)
    └── invalid → 400 "Invalid Product ID format!"
    │
    ▼
  validate quantity (delta)
    ├── !Number.isInteger(quantity) → 400 "non-zero integer"
    └── quantity === 0 → 400 "non-zero integer"
    │
    ▼
  Product.findById(productId)
    ├── null / !isActive → 404
    └── valid → continue
    │
    ▼
  Cart.findOne({ userId }).populate("items.productId")
    ├── null → 404 "Cart not found!" (กรณี quantity < 0)
    └── found → continue
    │
    ▼
  itemIndex = cart.items.findIndex(p => p.productId == productId)
    │
  ┌── itemIndex === -1 && quantity < 0 ──→ 400 "Cannot reduce; item not in cart!"
    │
    ▼
  targetQuantity = itemIndex > -1 ? cart.items[itemIndex].quantity + quantity : quantity
    │
    ▼
  targetQuantity < 0 → 400 "Quantity cannot be less than 0"
    │
    ▼
  quantity > 0 ? (กำลังเพิ่ม)
    ├── currentInCart = itemIndex > -1 ? cart.items[itemIndex].quantity : 0
    ├── getGlobalUnitsReserved(productId)
    ├── realAvailableStock = product.quantity - (globalUnitsHeld - currentInCart)
    ├── realAvailableStock < quantity → 400 (stock ไม่พอ)
    └── stock พอ → continue
    │
    ▼
  quantity <= 0? (ลด/ไม่เพิ่ม)
    └── (ข้าม stock check)
    │
    ▼
  ┌─ itemIndex > -1? ───────────────────┐
  ▼                                       ▼
  yes                                     no
  ├── targetQuantity === 0                └── cart.items.push({ productId, quantity, ... })
  │   → splice(itemIndex, 1)
  └── targetQuantity !== 0
      → cart.items[itemIndex].quantity = targetQuantity
    │
    ▼
  cart.save()
    │
    ▼
  return 200 + updated cart
```

```
DECISION TREE:

  PATCH /api/carts/quantity/:productId (cookie: accessToken)
    │
    ├── authUser fails → 401
    │
    └── authUser passes
         │
         ├── invalid productId format → 400
         │
         ├── invalid quantity (not integer / zero) → 400
         │
         └── inputs valid
              │
              ├── product not found / inactive → 404
              │
              └── product found
                   │
                   ├── item not in cart && quantity < 0 → 400
                   │
                   ├── targetQuantity < 0 → 400
                   │
                   ├── adding (quantity > 0) && stock not enough → 400
                   │
                   └── valid → update / add item
                        │
                        ├── existing item + targetQuantity === 0 → splice (remove)
                        ├── existing item + targetQuantity !== 0 → update quantity
                        └── new item + quantity > 0 → push to cart
                             │
                             ├── mongodb error → 500
                             └── success → 200
```

---

### getCart — GET /api/carts

```
FLOW CHART:

  START: GET /api/carts (authUser)
    │
    ▼
  Cart.findOne({ userId }).populate("items.productId")
    │
    ▼
  ┌── !foundCart || foundCart.items.length === 0
  │   → 200 { success: true, message: "Cart is empty!", data: { userId, items: [] } }
    │
    ▼
  initialLength = foundCart.items.length
    │
    ▼
  foundCart.items = foundCart.items.filter(item => item.productId !== null)
  (auto-cleanup: ลบ item ที่ product ถูกลบไปแล้ว)
    │
    ▼
  ┌── items.length !== initialLength
  │   → await foundCart.save() (อัปเดต DB)
    │
    ▼
  return 200 + populated cart data
```

```
DECISION TREE:

  GET /api/carts (cookie: accessToken)
    │
    ├── authUser fails → 401
    │
    └── authUser passes
         │
         ├── cart empty / no cart → 200 { items: [] }
         │
         └── cart has items
              │
              ├── some products were deleted (null after populate)
              │   → filter them out, save, return clean cart
              │
              └── all products exist → return cart as-is
```

---

### clearCart — DELETE /api/carts

```
FLOW CHART:

  START: DELETE /api/carts (authUser)
    │
    ▼
  Cart.findOne({ userId })
    │
  ┌── !cart
  │   → 200 { success: true, message: "Cart is empty!", data: { userId, items: [] } }
    │
    ▼
  cart.items = []
    │
    ▼
  cart.save()  (updatedAt → ถูก reset TTL 24 ชม.)
    │
    ▼
  return 200 + { userId, items: [] }
```

```
DECISION TREE:

  DELETE /api/carts (cookie: accessToken)
    │
    ├── authUser fails → 401
    │
    └── authUser passes
         │
         ├── no cart exists → 200 "Cart is empty!" (no error)
         │
         └── cart exists → clear items → save → 200 "Cart cleared!"
```

---

### editCartItem — PUT /api/carts

```
FLOW CHART:

  START: PUT /api/carts (authUser)
    │
    ▼
  [รับ body: productId, quantity (absolute)]
    │
    ▼
  validate input
    ├── !productId → 400
    └── quantity === undefined → 400
    │
    ▼
  targetQuantity = Number(quantity)
    ├── isNaN(targetQuantity) → 400 "non-negative number"
    └── targetQuantity < 0 → 400 "non-negative number"
    │
    ▼
  Product.findById(productId)
    ├── null / !isActive → 404
    └── valid → continue
    │
    ▼
  Cart.findOne({ userId })
    ├── null → 404 (ถ้าไม่มี cart เลย)
    └── found → continue
    │
    ▼
  itemIndex = cart.items.findIndex(p => p.productId == productId)
  currentInCart = itemIndex > -1 ? cart.items[itemIndex].quantity : 0
    │
    ▼
  ┌── targetQuantity > currentInCart ────┐
  (กำลังเพิ่มจำนวน)                       │
    │                                    │
    ▼                                    │
  quantityRequestedDifference            │
  = targetQuantity - currentInCart       │
    │                                    │
    ▼                                    │
  getGlobalUnitsReserved(productId)      │
    │                                    │
    ▼                                    │
  realAvailableStock < diff?             │
    ├── yes → 400 (stock ไม่พอ)          │
    └── no → continue  ◄─────────────────┘
    │
    ▼
  ┌────── itemIndex > -1? ──────┐
  ▼                              ▼
  yes                            no
  ├── targetQuantity === 0       └── targetQuantity > 0
  │   → splice(itemIndex, 1)        → cart.items.push({...})
  └── targetQuantity !== 0
      → cart.items[itemIndex].quantity = targetQuantity
    │
    ▼
  cart.save()
    │
    ▼
  Cart.findById().populate("items.productId")
    │
    ▼
  return 200 + updated cart
```

```
DECISION TREE:

  PUT /api/carts (cookie: accessToken)
    │
    ├── authUser fails → 401
    │
    └── authUser passes
         │
         ├── input invalid (missing productId / quantity) → 400
         │
         ├── quantity not a number / negative → 400
         │
         └── input valid
              │
              ├── product not found / inactive → 404
              │
              └── product found
                   │
                   ├── targetQuantity > currentInCart
                   │   └── stock not enough → 400
                   │
                   └── valid quantity
                        │
                        ├── item exists + targetQuantity === 0 → remove from cart
                        ├── item exists + targetQuantity > 0 → set quantity
                        ├── item not in cart + targetQuantity > 0 → add new item
                        └── item not in cart + targetQuantity === 0 → no-op
                             │
                             ├── mongodb error → 500
                             └── success → 200
```

---

### removeCartItem — POST /api/carts/remove

```
FLOW CHART:

  START: POST /api/carts/remove (authUser)
    │
    ▼
  [รับ body: productId]
    │
    ▼
  validate productId
    ├── !productId → 400 "Product ID is required!"
    └── !ObjectId.isValid(productId) → 400 "Invalid Product ID format!"
    │
    ▼
  Cart.findOneAndUpdate(
    { userId },
    { $pull: { items: { productId: new ObjectId(productId) } } },
    { returnDocument: "after" }
  )
    │
  ┌── !cart → 404 "Cart not found!"
    │
    ▼
  Cart.findById(cart._id).populate("items.productId")
    │
    ▼
  return 200 + populated cart (item ถูกลบออกไปแล้ว)
```

```
DECISION TREE:

  POST /api/carts/remove (cookie: accessToken)
    │
    ├── authUser fails → 401
    │
    └── authUser passes
         │
         ├── no productId → 400
         │
         ├── invalid productId format → 400
         │
         └── valid productId
              │
              ├── cart not found (no cart for user) → 404
              │
              └── cart found → $pull item
                   │
                   ├── item exists → removed, return 200 + updated cart
                   ├── item doesn't exist → $pull no-ops, return 200 + unchanged cart
                   │
                   ├── mongodb error → 500
                   └── success → 200
```


