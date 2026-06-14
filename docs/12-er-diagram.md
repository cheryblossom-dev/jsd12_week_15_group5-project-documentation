# ER Diagram — โครงสร้างฐานข้อมูล MongoDB

> แสดง **ความสัมพันธ์ของ Collection ต่างๆ** ใน MongoDB (Document-Based)

---

## 🔑 ความเข้าใจพื้นฐาน: NoSQL vs SQL

```
SQL (แบบตาราง)              NoSQL (MongoDB — แบบเอกสาร)
┌──────────────────┐        ┌──────────────────────────────┐
│  customers       │        │  users collection             │
│  ┌────┬────┬────┐│        │  [{                           │
│  │ id │name│... ││        │    _id: ObjectId,             │
│  └────┴────┴────┘│        │    firstname: "สมชาย",       │
│                  │        │    email: "...",              │
│  orders          │        │    addresses: [               │
│  ┌────┬────┬────┐│        │      { street: "สุขุมวิท",   │
│  │ id │user│... ││        │        city: "กรุงเทพ" }     │
│  └────┴────┴────┘│        │    ]                          │
│                  │        │  }]                           │
│  order_items     │        │                               │
│  ┌────┬────┬────┐│        │  orders collection            │
│  │ id │ord│... ││        │  [{                           │
│  └────┴────┴────┘│        │    _id: ObjectId,             │
│                  │        │    user: "ObjectId(user)",    │
│  products        │        │    items: [{                  │
│  ┌────┬────┬────┐│        │      product: "ObjectId(prd)",│
│  │ id │name│... ││        │      quantity: 2              │
│  └────┴────┴────┘│        │    }]                         │
└──────────────────┘        └──────────────────────────────┘
```

**ข้อแตกต่างสำคัญ:**
- SQL ใช้ JOIN เพื่อเชื่อมตาราง
- MongoDB **ฝังข้อมูล (Embed)** หรือ **อ้างอิงด้วย Reference (ObjectId)** แทน

---

## 🗄️ ER Diagram เต็มระบบ (MongoDB Collections)

```
┌────────────────────────────────────────────────────────────────────────────┐
│                                                                             │
│  ┌─────────────────────────────────┐                                       │
│  │          users                  │                                       │
│  │─────────────────────────────────│                                       │
│  │ _id: ObjectId (PK)             │──┐                                    │
│  │ firstname: String              │  │  (1 user มีหลาย address)          │
│  │ lastname: String               │  │                                    │
│  │ email: String (unique)         │  │  ┌──────────────────────┐          │
│  │ password: String (hashed)      │  │  │  addresses (embedded)│          │
│  │ phone: String                  │  └──│──────────────────────│          │
│  │ role: String ["user","admin"]  │     │  street: String      │          │
│  │ avatarUrl: String              │     │  city: String        │          │
│  └──────────────┬─────────────────┘     │  state: String       │          │
│                 │                       │  zip: String         │          │
│                 │ (1 user มีหลาย order) │  country: String     │          │
│                 │                       │  isDefault: Boolean  │          │
│                 ▼                       └──────────────────────┘          │
│  ┌─────────────────────────────────┐                                       │
│  │          orders                 │                                       │
│  │─────────────────────────────────│                                       │
│  │ _id: ObjectId (PK)             │  ┌───────────────────────────┐         │
│  │ user: ObjectId (FK → users)    │  │  items (embedded array)   │         │
│  │ totalPrice: Number             │  │───────────────────────────│         │
│  │ shippingFee: Number            │  │  product: ObjectId (FK)   │──┐     │
│  │ status: String                 │  │  quantity: Number         │  │     │
│  │  ["Pending","Paid",...]        │  │  price: Number            │  │     │
│  │ paymentMethod: String          │  └───────────────────────────┘  │     │
│  │ shippingAddress: Object        │                                 │     │
│  │ orderDate: Date                │                                 │     │
│  └────────────────────────────────┘                                 │     │
│                                                                      │     │
│  ┌─────────────────────────────────┐                                 │     │
│  │          products               │◄────────────────────────────────┘     │
│  │─────────────────────────────────│                                       │
│  │ _id: ObjectId (PK)             │──┐                                    │
│  │ productname: String             │  │                                    │
│  │ desc: String                    │  │  (1 category มีหลาย product)      │
│  │ price: Number                   │  │                                    │
│  │ quantity: Number (stock)        │  │  ┌──────────────────────┐          │
│  │ categoryId: ObjectId (FK)       │──┼──│  categories          │          │
│  │ imageUrl: String                │  │  │──────────────────────│          │
│  │ tag: String                     │  │  │  _id: ObjectId (PK)  │          │
│  │ kcal: Number                    │  │  │  categoryname: String│          │
│  │ protein: String                 │  │  │  desc: String        │          │
│  │ carbs: String                   │  │  └──────────────────────┘          │
│  │ fat: String                     │  │                                    │
│  └─────────────────────────────────┘  │                                    │
│                                        │                                    │
│  ┌─────────────────────────────────┐   │                                    │
│  │          carts                  │   │                                    │
│  │─────────────────────────────────│   │                                    │
│  │ _id: ObjectId (PK)             │   │                                    │
│  │ user: ObjectId (FK → users)    │───┘  (unique: 1 user มี 1 cart)       │
│  │ items: [                       │                                       │
│  │   {                            │  ┌──────────────────────────┐          │
│  │     productId: ObjectId (FK)   │──│  products (同上)          │          │
│  │     quantity: Number           │  └──────────────────────────┘          │
│  │     price: Number              │                                       │
│  │   }                            │                                       │
│  │ ]                              │                                       │
│  └─────────────────────────────────┘                                       │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 🔗 ความสัมพันธ์ระหว่าง Collection

| Collection A | ความสัมพันธ์ | Collection B | คำอธิบาย |
|-------------|-------------|-------------|----------|
| `users` | 1 → N | `orders` | 1 คนมีหลายออเดอร์ (FK: `user` ใน orders) |
| `users` | 1 → 1 | `carts` | 1 คนมี 1 ตะกร้า (FK: `user` ใน carts) |
| `users` | 1 → N | `addresses` | 1 คนมีหลายที่อยู่ (embedded ใน users) |
| `orders` | N → 1 | `products` | หลายออเดอร์อ้างถึงสินค้าเดียวกัน (`items[].product`) |
| `carts` | N → 1 | `products` | หลายตะกร้าอ้างถึงสินค้าเดียวกัน (`items[].productId`) |
| `products` | N → 1 | `categories` | หลายสินค้าอยู่ในหมวดหมู่เดียวกัน (`categoryId`) |

---

## 📦 โครงสร้าง Document จริงใน MongoDB

### users

```javascript
{
  _id: ObjectId("665b..."),
  firstname: "สมชาย",
  lastname: "ใจดี",
  email: "somchai@email.com",
  password: "$2b$10$...",              // 🔐 เข้ารหัสแล้ว
  phone: "0812345678",
  role: "user",                         // "user" หรือ "admin"
  addresses: [
    {
      street: "123/45 ถ.สุขุมวิท",
      city: "กรุงเทพ",
      state: "กรุงเทพมหานคร",
      zip: "10110",
      country: "ไทย",
      isDefault: true
    }
  ],
  avatarUrl: "",
  createdAt: ISODate("..."),
  updatedAt: ISODate("...")
}
```

### products

```javascript
{
  _id: ObjectId("665c..."),
  productname: "อกไก่ปั่น ข้าวกล้อง",
  desc: "อกไก่สดปั่นเนียน ปรุงรสเบาๆ...",
  price: 89,
  quantity: 50,                         // สต๊อกคงเหลือ
  categoryId: ObjectId("665a..."),      // FK → categories
  imageUrl: "https://...",
  tag: "Best Seller",
  kcal: 420,
  protein: "40g",
  carbs: "30g",
  fat: "5g",
  createdAt: ISODate("..."),
  updatedAt: ISODate("...")
}
```

### categories

```javascript
{
  _id: ObjectId("665a..."),
  categoryname: "อกไก่ปั่น",
  desc: "เมนูอกไก่ปั่นเพื่อสุขภาพ",
  createdAt: ISODate("..."),
  updatedAt: ISODate("...")
}
```

### orders

```javascript
{
  _id: ObjectId("665d..."),
  user: ObjectId("665b..."),            // FK → users
  items: [
    {
      product: ObjectId("665c..."),     // FK → products
      quantity: 2,
      price: 89
    }
  ],
  totalPrice: 178,
  shippingFee: 30,
  shippingAddress: {
    street: "123/45 ถ.สุขุมวิท",
    city: "กรุงเทพ",
    state: "กรุงเทพมหานคร",
    zip: "10110",
    country: "ไทย"
  },
  paymentMethod: "bank",
  status: "Pending",                    // Pending → Paid → Shipped → Delivered
  orderDate: ISODate("..."),
  createdAt: ISODate("..."),
  updatedAt: ISODate("...")
}
```

### carts

```javascript
{
  _id: ObjectId("665e..."),
  user: ObjectId("665b..."),            // FK → users (unique)
  items: [
    {
      productId: ObjectId("665c..."),   // FK → products
      quantity: 2,
      price: 89
    }
  ],
  createdAt: ISODate("..."),
  updatedAt: ISODate("...")
}
```

---

## 🎯 Data Flow Diagram — ข้อมูลไหลอย่างไร

```
┌─────────┐     POST/login      ┌──────────┐    query     ┌──────────┐
│ Frontend │───────────────────▶│ Backend  │──────────────▶│ MongoDB  │
│ (React)  │                    │ (Express)│               │ (Atlas)  │
│          │◀───────────────────│          │◀──────────────│          │
└─────────┘     JSON + Cookie   └──────────┘    document   └──────────┘

ตัวอย่าง: สมัครสมาชิก
───────────────

Frontend ส่ง:                    Backend ทำ:                    MongoDB:
{                               1. ตรวจสอบ email ซ้ำ           users.insertOne({
  email: "test@test.com",       2. hash password                     email: "...",
  password: "123456",           3. สร้าง user doc                    password: "$2b$..."
  name: "ทดสอบ"                 4. บันทึกลง DB                  })
}                               5. สร้าง JWT token
                                6. ส่ง token ใน cookie
                                7. ส่ง response กลับ
```

---

## 📊 สรุป Collections

| Collection | จำนวน Field โดยประมาณ | บทบาท |
|-----------|----------------------|--------|
| `users` | ~10 fields + embedded array | เก็บข้อมูลผู้ใช้ + ที่อยู่ |
| `products` | ~12 fields | ข้อมูลสินค้า + โภชนาการ + สต๊อก |
| `categories` | ~4 fields | หมวดหมู่สินค้า |
| `orders` | ~9 fields + embedded array | คำสั่งซื้อ + รายการสินค้า |
| `carts` | ~5 fields + embedded array | ตะกร้าสินค้า (1 ต่อ 1 user) |
