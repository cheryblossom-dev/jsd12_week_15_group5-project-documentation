# Data Schemas / Models — โครงสร้างข้อมูลของระบบ

> แสดง **Schema ของแต่ละ Model** ทั้งฝั่ง Backend (Mongoose) และ Frontend (State)

---

## 🧬 Backend Mongoose Schemas

### User Model

```javascript
const userSchema = new mongoose.Schema({
  username:   { type: String, required: true, trim: true },
  email:      { type: String, required: true, unique: true, lowercase: true, trim: true },
  password:   { type: String, required: true, minlength: 8, select: false },
  tel:        { type: String, required: true },
  role:       { type: String, enum: ["user", "admin"], default: "user" },
  address:    [addressSchema]            // embedded sub-document
}, { timestamps: true });

// 🔐 ก่อนบันทึก: hash password ด้วย bcrypt
// 🔍 เวลาล็อกอิน: ใช้ .select('+password') เพื่อดึง password มาด้วย
```

**Indexes ที่ใช้:**

| Index | คอลัมน์ | เหตุผล |
|-------|--------|--------|
| Unique | `email` | ป้องกันสมัครซ้ำ, ค้นหาเวลา login |
| มาตรฐาน | `role` | filter user vs admin |

---

### Address Schema (Sub-document)

```javascript
const addressSchema = new mongoose.Schema({
  label:          { type: String, required: true },
  recieveName:    { type: String, required: true },
  recieveAddress: { type: String, required: true },
  recieveTel:     { type: String, required: true },
  isDefault:      { type: Boolean, default: false }
});

// ฝังอยู่ใน userSchema.address[]
// ไม่มี collection แยก — อยู่ใน user document
```

---

### Product Model

```javascript
const productSchema = new mongoose.Schema({
  productname: { type: String, required: true, trim: true, index: true, unique: true },
  desc:        { type: String, default: "" },
  price:       { type: Number, required: true, min: 0 },
  quantity:    { type: Number, default: 1 },
  categoryId:  { type: mongoose.Schema.Types.ObjectId, ref: "Category", required: true },
  imageUrl:    { type: String, default: "" },
  tag:         { type: String, default: "" },
  kcal:        { type: Number, default: 0 },
  protein:     { type: String, default: "0g" },     // เก็บเป็น string เพื่อความยืดหยุ่น
  carbs:       { type: String, default: "0g" },
  fat:         { type: String, default: "0g" },
  isActive:    { type: Boolean, default: true },
}, { timestamps: true });
```

**Indexes ที่ใช้:**

| Index | คอลัมน์ | เหตุผล |
|-------|--------|--------|
| Index (text) | `productname` | ค้นหาสินค้าช้า |
| Index | `categoryId` | join กับ categories |
| Index | `price` | เรียงราคา |

---

### Category Model

```javascript
const categorySchema = new mongoose.Schema({
  categoryname: { type: String, required: true, unique: true, trim: true },
}, { timestamps: true });
```

**Indexes:**

| Index | คอลัมน์ | เหตุผล |
|-------|--------|--------|
| Unique | `categoryname` | ห้ามมีชื่อหมวดซ้ำ |

---

### Cart Model

```javascript
const cartItemSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
  name:      { type: String },
  imageUrl:  { type: String },
  quantity:  { type: Number, required: true, min: 0 },
  price:     { type: Number, required: true, min: 0 }
}, { _id: false });

const cartSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
  items: [cartItemSchema]
}, { timestamps: true });

cartSchema.index({ updatedAt: 1 }, { expireAfterSeconds: 86400 });
```

**Indexes:**

| Index | คอลัมน์ | เหตุผล |
|-------|--------|--------|
| Unique | `userId` | 1 user มี 1 cart เท่านั้น |

---

### Order Model

```javascript
const orderItemSchema = new mongoose.Schema({
  productId:   { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
  productname: { type: String, required: true },
  quantity:    { type: Number, required: true, min: 1 },
  price:       { type: Number, required: true, min: 0 }
}, { _id: false });

const orderSchema = new mongoose.Schema({
  userId:          { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  items:            [orderItemSchema],
  total:            { type: Number, required: true, min: 0 },
  subtotal:         { type: Number, required: true },
  shippingFee:      { type: Number, default: 30 },
  deliveryAddress:  { type: addressSchema, required: true },
  paymentMethod:    { type: String, enum: ["Cash on Delivery", "Bank transfer"], required: true },
  status:           { type: String, enum: ["Pending", "Paid", "Canceled"], default: "Pending" },
}, { timestamps: true });
```

**Indexes:**

| Index | คอลัมน์ | เหตุผล |
|-------|--------|--------|
| Index | `userId` | ดูออเดอร์ของ user |
| Index | `status` | filter by status |

---

## 🔄 State Machine — Status ของ Order

```
                    ┌──────────┐
                    │ Pending  │  ← เริ่มต้น (รอชำระเงิน)
                    └────┬─────┘
                         │
                    ┌────┴────┐
                    ▼         ▼
               ┌────────┐ ┌──────────┐
               │  Paid  │ │ Canceled │
               └────────┘ └──────────┘
```

**กฎ:**
- `Pending` → `Paid`: user กดชำระเงิน
- `Pending` → `Canceled`: user กดยกเลิก (หรือ admin)
- `Paid` → `Canceled`: admin ยกเลิก
- ❌ **ห้าม** ย้อนกลับจาก `Paid` หรือ `Canceled` → `Pending`

---

## 📱 Frontend State (React Context)

### AuthContext State

```javascript
{
  user: {               // null ถ้ายังไม่ล็อกอิน
    _id: "665b...",
    username: "สมชาย",
    email: "somchai@email.com",
    tel: "0812345678",
    role: "user",          // "user" | "admin"
    address: [
      { label: "...", recieveName: "...", recieveAddress: "...", recieveTel: "...", isDefault: true }
    ]
  },
  loading: false,          // true = กำลังโหลด (แสดง SkeletonLoader)
  handleLogin: fn,         // fn(email, password) → login + fetch profile
  handleLogout: fn,        // fn() → logout API + set null
  updateUser: fn           // fn(data) → merge กับ user ปัจจุบัน
}
```

### CartContext State

```javascript
{
  items: [                 // array สินค้าในตะกร้า
    {
      _id: "665c...",          // product._id
      productId: { ... },      // populated product object
      name: "อกไก่ปั่น ข้าวกล้อง",
      price: 89,
      quantity: 2,
      imageUrl: "https://..."
    }
  ],
  subtotal: 178,           // รวมราคาสินค้า
  total: 208,              // subtotal + shippingFee (30)
  cartLoading: false,
  addItem: fn,             // fn(product) → POST /api/carts
  incrementQty: fn,         // fn(id) → เพิ่ม qty
  decrementQty: fn,         // fn(id) → ลด qty
  removeItem: fn,           // fn(id) → ลบสินค้า
  clearCart: fn             // fn() → DELETE /api/carts
}
```

---

## 🔗 ความสัมพันธ์ของ Schema ผ่าน Frontend State

```
Frontend Page          Backend Model      MongoDB Collection
────────────           ────────────       ─────────────────

DProfileScreen  ───▶   User Model     ───▶  users
  (useAuth().user)       .findById()

DCatalogScreen  ───▶   Product Model  ───▶  products
  (getProducts())       .find().populate('categoryId')

DCartCheckout   ───▶   Cart Model     ───▶  carts
  (useCart().items)     .findOne({userId}).populate('items.productId')

DTrackingScreen ───▶   Order Model    ───▶  orders
  (getMyOrders())       .find({userId}).populate('items.productId')

AdminDashboard  ───▶   Order + User    ───▶  orders + users
  (getAdminStats())     (aggregate)
```

---

## 📊 Schema Comparison Backend ↔ Frontend

| Field | Backend (Mongoose) | Frontend (Context) | ต่างกันอย่างไร |
|-------|-------------------|--------------------|--------------|
| `_id` | `ObjectId` | `string` | MongoDB ObjectId → JS string |
| `username` | `String` | `string` | user model แทน firstname/lastname |
| `tel` | `String` | `string` | user model แทน phone |
| `address` | `[addressSchema]` | `array` | embedded sub-document (singular) |
| `price` | `Number (float)` | `Number (float)` | เหมือนกัน |
| `quantity` | `Number (int)` | `Number (int)` | เหมือนกัน |
| `items[].productId` | `ObjectId (ref)` | `populated object` | Frontend ได้ populated data เลย |
| `items[].productname` | `String` | `string` | order item (denormalized) |
| `password` | `hashed string` | ❌ ไม่มี | ไม่เคยส่งกลับไป frontend |
| `role` | `string enum` | `string` | เหมือนกัน |
| `total` | `Number` | `Number` | order model (แทน totalPrice) |
| `deliveryAddress` | `addressSchema` | `object` | order model (แทน shippingAddress) |
| `isActive` | `Boolean` | ❌ ไม่มี | product model (soft delete) |
| `createdAt` | `Date` | `string (ISO)` | Mongoose ส่งเป็น ISO string |
