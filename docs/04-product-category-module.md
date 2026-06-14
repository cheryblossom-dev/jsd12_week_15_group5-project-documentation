# คู่มือ Backend Group 5 — ไฟล์ 4: Product & Category Module

> คู่มือนี้มีทั้งหมด 3 ส่วน — อ่านตามความต้องการได้เลย
> 
> **📖 วิธีการอ่านไฟล์นี้:**
> 
> | ส่วน | เนื้อหา |
> |------|--------|
> | **ส่วนที่ 1 — อธิบายโค้ด** | อ่านโค้ดทีละบรรทัด + เหตุผล → เหมาะกับมือใหม่ |
> | **ส่วนที่ 2 — API Reference** | ตัวอย่าง request/response, curl test |
> | **ส่วนที่ 3 — Function Flow Charts** | ภาพรวม workflow + decision tree |

---

## `src/modules/products/product.model.js`

```js
import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    productname: {
      type: String,
      required: true,
      unique: true,
    },
```
- ชื่อสินค้าห้ามซ้ำในระบบ — กันของซ้ำใน catalog

```js
    price: {
      type: Number,
      required: true,
    },
```
- ราคาเป็น Number ไม่ใช่ String เพราะต้องคำนวณได้ เช่น `price * quantity`

```js
    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
```
- `ObjectId` = ประเภทข้อมูลพิเศษของ MongoDB สำหรับเก็บ reference ไปยัง document อื่น
- `ref: "Category"` = บอกว่า ID นี้ชี้ไปที่ collection "categories"
- ทำให้ใช้ `.populate("categoryId")` ดึงข้อมูล Category มาพร้อมกันได้
- สินค้าทุกชิ้นต้องมี category

```js
    quantity: {
      type: Number,
      default: 1,
    },
```
- จำนวน stock คงเหลือ
- `default: 1` = ถ้าสร้างสินค้าใหม่ไม่ระบุ stock → มี 1 ชิ้น

```js
    kcal: { type: Number },
    protein: { type: String },
    carbs: { type: String },
    fat: { type: String },
```
- ข้อมูลโภชนาการ — ไม่บังคับ (ไม่มี `required: true`)
- `protein`, `carbs`, `fat` เป็น String ไม่ใช่ Number — อาจเพราะต้องการเก็บหน่วยด้วย เช่น "25g"
- `kcal` เป็น Number เพราะเป็นตัวเลขล้วน

```js
    tag: { type: String },
    desc: { type: String },
    imageUrl: { type: String },
```
- tag = keyword สำหรับ filter เช่น "เผ็ด", "มังสวิรัติ"
- desc = คำอธิบายสินค้า
- imageUrl = URL รูปภาพ (เก็บแค่ URL ไม่ได้เก็บไฟล์ใน DB)

```js
    isActive: { type: Boolean, default: true },
```
- **Soft delete flag** — แทนที่จะลบจริง → ตั้ง `isActive: false`
- เหตุผล: order เก่าที่มีสินค้านี้ยังต้องอ่านข้อมูลได้ ถ้าลบจริงข้อมูล order จะพัง

```js
  },
  { timestamps: true },
);
```
- `timestamps: true` = สร้าง `createdAt` และ `updatedAt` อัตโนมัติ

```js
export const Product = mongoose.model("Product", productSchema);
```
- สร้าง Model — mongoose จะสร้าง collection "products" ใน DB

---

## `src/modules/products/product.controller.js`

### `getProducts` — ดูสินค้าทั้งหมด (มี filter + sort + pagination)

```js
export const getProducts = async (req, res, next) => {
    try {
        const {
            productname,
            sort,
            categoryId,
            page = 1,
            limit = 8,
        } = req.query;
```
- `req.query` = query string ใน URL เช่น `/api/products?page=2&limit=8&sort=price_asc`
- destructure พร้อม default value: `page = 1` และ `limit = 8`
- ถ้าไม่ส่ง page มา → ใช้หน้า 1 ดีฟอลต์

```js
        let filter = { isActive: true };
```
- filter เริ่มต้น: แสดงเฉพาะสินค้าที่ active (ไม่โชว์ของที่ soft delete ไปแล้ว)
- ใช้ `let` เพราะจะเพิ่ม condition เข้ามาทีหลัง

```js
        if (productname) {
            filter.productname = { $regex: productname, $options: "i" };
        }
```
- `$regex` = MongoDB regex search — ค้นหาชื่อสินค้าแบบ partial match
- เช่น `productname=ไก่` → จะเจอ "ไก่ทอด", "ข้าวไก่", "ไก่ผัดเผ็ด"
- `$options: "i"` = case-insensitive (ไม่แยกพิมพ์เล็กพิมพ์ใหญ่)

```js
        if (categoryId) {
            filter.categoryId = categoryId;
        }
```
- กรองสินค้าตาม category
- ถ้าส่ง `categoryId` มา → เพิ่มเป็น condition ใน filter

```js
        let query = Product.find(filter);
```
- สร้าง query object แต่ยังไม่ execute (ยังไม่ส่งไป DB)
- Mongoose ใช้ pattern นี้เพื่อให้ chain method ต่อได้ก่อน execute

```js
        if (sort === "price_asc") {
            query = query.sort({ price: 1 });
        } else if (sort === "price_dsc") {
            query = query.sort({ price: -1 });
        }
```
- `{ price: 1 }` = เรียงจากน้อยไปมาก
- `{ price: -1 }` = เรียงจากมากไปน้อย
- ถ้าไม่ส่ง sort มา → ไม่ sort (ตามลำดับ default ของ MongoDB)

```js
        const pageNum = parseInt(page, 10);
        const limitNum = parseInt(limit, 10);
        const skip = (pageNum - 1) * limitNum;
```
- `parseInt(page, 10)` = แปลง string เป็น integer ด้วยฐาน 10
- จำเป็นเพราะ `req.query` คืนค่าเป็น string เสมอ แม้จะส่ง `?page=2`
- `skip` = กี่ document ที่ต้องข้ามไป เช่น page 3, limit 8 → skip 16

```js
        query = query.skip(skip).limit(limitNum);
```
- `.skip()` = ข้ามไป N document
- `.limit()` = เอาแค่ N document
- นี่คือ pagination แบบ offset-based

```js
        const totalProducts = await Product.countDocuments(filter);
        const totalPages = Math.ceil(totalProducts / limitNum);
```
- นับ document ทั้งหมดที่ match filter (ไม่ใช่แค่ page นี้)
- `Math.ceil()` = ปัดขึ้น เช่น 17 สินค้า / 8 ต่อหน้า = 2.125 → 3 หน้า

```js
        const products = await query;
```
- execute query จริง ๆ ตอนนี้ (ส่งไป MongoDB)

```js
        return res.status(200).json({
            success: true,
            count: products.length,
            pagination: {
                totalProducts,
                totalPages,
                currentPage: pageNum,
                limit: limitNum,
            },
            data: products,
        });
```
- คืน data พร้อม pagination info ให้ frontend ใช้ render "หน้า 1 / 3"

---

### `getProduct` — ดูสินค้าชิ้นเดียว

```js
export const getProduct = async (req, res, next) => {
    try {
        const { id } = req.params;
        const foundProduct = await Product.findOne({ _id: id, isActive: true });
```
- `findOne({ _id: id, isActive: true })` = ค้นหาด้วย id และต้องเป็น active เท่านั้น
- ต่างจาก `findById(id)` ตรงที่เพิ่ม condition `isActive: true`
- สินค้าที่ soft delete แล้วจะไม่แสดงในหน้า public

```js
        if (!foundProduct) {
            return res.status(404).json({
                success: false,
                message: `Product id ${id} not found!`,
            });
        }
        return res.status(200).json({ success: true, data: foundProduct });
```

---

### `createProduct` — สร้างสินค้าใหม่ (admin)

```js
export const createProduct = async (req, res, next) => {
    const {
        productname, price, categoryId, quantity,
        kcal, protein, carbs, fat, tag, desc, imageUrl, isActive,
    } = req.body || {};

    if (!productname || !price || !categoryId) {
        return res.status(400).json({
            success: false,
            message: "Productname, Price, Category ID is required!",
        });
    }
```
- validate เฉพาะ field จำเป็น 3 อัน: ชื่อ, ราคา, category

```js
    try {
        const newProduct = await Product.create({
            productname, price, categoryId,
            quantity: quantity === null || quantity === undefined ? 1 : quantity,
```
- `quantity === null || quantity === undefined ? 1 : quantity`
- ถ้าส่ง `null` หรือไม่ส่ง quantity มา → ใช้ค่า 1 แทน
- ถ้าส่ง `0` มา → ใช้ `0` (สินค้าหมด stock)
- logic นี้ต่างจากการใช้ `|| 1` เพราะ `0 || 1 = 1` แต่ `0 === null = false` → ใช้ 0

```js
            kcal, protein, carbs, fat, tag, desc, imageUrl, isActive,
        });
        return res.status(201).json({ success: true, data: newProduct });
```

---

### `updateProduct` — แก้สินค้า (admin)

```js
export const updateProduct = async (req, res, next) => {
    const { id } = req.params;
    ...
    try {
        const foundProduct = await Product.findById(id);
```
- Admin ค้นหาด้วย id โดยตรง ไม่กรอง `isActive` — admin เห็นทุกอัน

```js
        if (productname !== undefined) foundProduct.productname = productname;
        if (price !== undefined) foundProduct.price = price;
        ...
        if (quantity !== undefined) {
            foundProduct.quantity = quantity === null ? 1 : quantity;
        }
```
- pattern `if (xxx !== undefined)` = แก้เฉพาะ field ที่ส่งมา
- ทำให้ PATCH-like behavior — ไม่ต้องส่ง field ทุกอันถ้าแก้แค่บางอัน
- `quantity === null ? 1 : quantity` = ถ้าส่ง null มา → reset เป็น 1

```js
        const saveProduct = await foundProduct.save();
        return res.status(200).json({ success: true, data: saveProduct });
```

---

### `deleteProduct` — Soft delete สินค้า (admin)

```js
export const deleteProduct = async (req, res, next) => {
    const { id } = req.params;
    try {
        const foundProduct = await Product.findById(id);
        if (!foundProduct) {
            return res.status(404).json({ ... });
        }

        foundProduct.isActive = false;
        await foundProduct.save();
        return res.status(200).json({
            success: true,
            message: `Product ${foundProduct.productname} deactivated`,
        });
```
- **ไม่ลบจริง** — แค่ตั้ง `isActive: false`
- เหตุผล: ถ้าลบจริง order เก่าที่มีสินค้านี้จะ reference ไปไม่ได้ → ข้อมูลเสีย
- สินค้าที่ deactivate จะไม่แสดงใน `getProducts` (filter `isActive: true`) แต่ข้อมูลยังอยู่ใน DB

---

## `src/modules/categories/category.model.js`

```js
import mongoose from "mongoose";

const categorySchema = new mongoose.Schema(
  {
    categoryname: {
      type: String,
      required: true,
      unique: true,
    },
  },
  { timestamps: true },
);

export const Category = mongoose.model("Category", categorySchema);
```
- Schema ง่ายมาก — มีแค่ `categoryname` field เดียว
- `unique: true` = ชื่อ category ห้ามซ้ำ
- mongoose จะสร้าง collection "categories" ใน DB

---

## `src/modules/categories/categories.controller.js`

### `getCategories`

```js
export const getCategories = async (req, res, next) => {
    try {
        const categories = await Category.find();
        if (categories.length === 0) {
            return res.status(200).json({
                success: true,
                message: "No categories found",
                data: [],
            });
        }
        return res.status(200).json({ success: true, data: categories });
```
- ตรวจ empty แล้วคืน empty array (ไม่ใช่ 404 เพราะไม่ใช่ error แค่ไม่มีข้อมูล)
- ส่ง 200 + empty array ดีกว่า 404 เพราะ frontend จัดการง่ายกว่า

### `getCategory`

```js
export const getCategory = async (req, res, next) => {
    try {
        const { id } = req.params;
        const foundCategory = await Category.findById(id);
        if (!foundCategory) {
            return res.status(404).json({ ... });
        }
        return res.status(200).json({ success: true, data: foundCategory });
```

### `createCategory`

```js
export const createCategory = async (req, res, next) => {
    const { categoryname } = req.body || {};
    if (!categoryname) {
        return res.status(400).json({ ... });
    }
    try {
        const newCategory = await Category.create({ categoryname });
        return res.status(201).json({ success: true, data: newCategory });
```
- `201` = Created
- ถ้าชื่อ category ซ้ำ → MongoDB throw 11000 → error handler จัดการ

### `updateCategory`

```js
export const updateCategory = async (req, res, next) => {
    const { id } = req.params;
    const { categoryname } = req.body || {};
    if (!categoryname) {
        return res.status(400).json({ ... });
    }
    try {
        const foundCategory = await Category.findById(id);
        if (!foundCategory) { return res.status(404)... }
        foundCategory.categoryname = categoryname;
        await foundCategory.save();
        return res.status(200).json({ success: true, data: foundCategory });
```

### `deleteCategory`

```js
export const deleteCategory = async (req, res, next) => {
    const { id } = req.params;
    try {
        const foundCategory = await Category.findById(id);
        if (!foundCategory) { return res.status(404)... }
        await foundCategory.deleteOne();
        return res.status(200).json({
            success: true,
            message: `Category ${foundCategory.categoryname} deleted`,
        });
```
- `.deleteOne()` = ลบจริง ไม่ใช่ soft delete (ต่างจาก product)
- **⚠️ ข้อควรระวัง:** ถ้าลบ category ที่มีสินค้าอยู่ → สินค้าเหล่านั้น `categoryId` จะ invalid
- ควรตรวจก่อนลบว่ามีสินค้าอยู่ใน category นี้ไหม

---

### 📋 API Reference — ดูสินค้าทั้งหมด (GET /api/products)

**ตัวอย่าง request (ใน browser หรือ curl):**
```
GET http://localhost:3000/api/products?page=1&limit=8&categoryId=xxx
```

**ตัวอย่าง response (200):**
```json
{
  "success": true,
  "count": 3,
  "pagination": {
    "totalProducts": 15,
    "totalPages": 2,
    "currentPage": 1,
    "limit": 8
  },
  "data": [
    {
      "_id": "64abc...",
      "productname": "ข้าวผัดกระเพราไก่",
      "price": 55,
      "categoryId": "64def...",
      "quantity": 50,
      "imageUrl": "https://example.com/krapao.jpg",
      "isActive": true,
      "createdAt": "2025-01-01T00:00:00.000Z"
    }
  ]
}
```

### ดูสินค้าชิ้นเดียว (GET /api/products/:id)

**ตัวอย่าง response (200):**
```json
{
  "success": true,
  "data": {
    "_id": "64abc...",
    "productname": "ข้าวผัดกระเพราไก่",
    "price": 55,
    "desc": "กระเพราไก่ไข่ดาว ข้าวหอมมะลิ",
    "quantity": 50,
    "kcal": 450,
    "protein": "25g",
    "tag": "เผ็ด",
    "categoryId": "64def...",
    "isActive": true
  }
}
```

**Error (404) — ไม่เจอสินค้า:**
```json
{
  "success": false,
  "message": "Product id 64abc... not found!"
}
```

### สร้างสินค้า (admin) — POST /api/products

**Request body:**
```json
{
  "productname": "ข้าวผัดกระเพราหมู",
  "price": 50,
  "categoryId": "64def...",
  "quantity": 100,
  "tag": "เผ็ด",
  "imageUrl": "https://example.com/pic.jpg"
}
```

**Response (201):**
```json
{
  "success": true,
  "data": { "...product data..." }
}
```

### Error Scenarios สำหรับ Product

| สิ่งที่ผิด | รหัส | ข้อความ |
|-----------|------|---------|
| ไม่ส่ง productname / price / categoryId | `400` | `Productname, Price, Category ID is required!` |
| productname ซ้ำ | `400` | `Key productname already exists` |
| ID format ไม่ถูกต้อง | `400` | `The provided ID format 'abc' is invalid!` |
| ไม่เจอสินค้า ID นี้ | `404` | `Product id xxx not found!` |

### 🧪 ทดสอบด้วย curl

```bash
# ดูสินค้าทั้งหมด
curl http://localhost:3000/api/products

# ดูสินค้าพร้อมค้นหา + เรียงราคา
curl "http://localhost:3000/api/products?productname=ไก่&sort=price_asc"

# ดูสินค้าแบบแบ่งหน้า
curl "http://localhost:3000/api/products?page=2&limit=4"

# ดูสินค้าชิ้นเดียว (เปลี่ยน ID จริง)
curl http://localhost:3000/api/products/64abc123...

# สร้างสินค้า (ต้องล็อกอินเป็น admin)
curl -X POST http://localhost:3000/api/products \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{"productname":"ข้าวผัดกระเพราหมู","price":50,"categoryId":"64def...","quantity":100}'

---

## 🧭 Function Flow Charts — ภาพรวม workflow ทั้ง module

> แผนภาพการทำงานของแต่ละฟังก์ชัน — เห็นภาพรวมก่อนอ่าน detail

---

### getProducts — GET /api/products

```
FLOW CHART:

  START: GET /api/products (no auth)
    │
    ▼
  [รับ query params: productname?, sort?, categoryId?, page=1, limit=8]
    │
    ▼
  filter = { isActive: true }
    │
  ┌─ optional filters ──────┐
  │  productname? → $regex   │
  │  categoryId?  → filter   │
  └─────────────────────────┘
    │
    ▼
  query = Product.find(filter)
    │
  ┌─ optional sort ───────────────┐
  │  "price_asc"  → .sort(price:1)│
  │  "price_dsc"  → .sort(price:-1)│
  └───────────────────────────────┘
    │
    ▼
  pageNum = parseInt(page, 10)
  limitNum = parseInt(limit, 10)
  skip = (pageNum - 1) * limitNum
    │
    ▼
  query.skip(skip).limit(limitNum)
    │
    ▼
  ┌─ parallel ─────────────────────┐
  │  totalProducts = countDocuments │
  │  products = await query         │
  └────────────────────────────────┘
    │
    ▼
  totalPages = Math.ceil(totalProducts / limitNum)
    │
    ▼
  return 200 + { count, pagination, data }
    │
  catch(error) → next(error)
```

```
DECISION TREE:

  GET /api/products
    │
    ├── DB error → next(error) → errorHandler → 500
    │
    └── success
         │
         ├── products.length === 0 → 200 + empty array
         │
         └── products found → 200 + pagination + data
              │
              ├── has productname filter → $regex search
              ├── has categoryId filter → filter by category
              ├── has sort → price_asc or price_dsc
              └── no sort → default order (MongoDB natural)
```

---

### getProduct — GET /api/products/:id

```
FLOW CHART:

  START: GET /api/products/:id (no auth)
    │
    ▼
  id = req.params.id
    │
    ▼
  Product.findOne({ _id: id, isActive: true })
    │
    ├── not found → 404 + "not found"
    │
    └── found → 200 + product data
    │
  catch(error) → next(error)
```

```
DECISION TREE:

  GET /api/products/:id
    │
    ├── DB error → next(error) → errorHandler → 500
    │
    ├── not found (null) → 404 + "Product id xxx not found!"
    │
    └── found → 200 + { success: true, data: foundProduct }
```

---

### createProduct — POST /api/products (admin)

```
FLOW CHART:

  START: POST /api/products (authUser → adminOnly)
    │
    ▼
  [รับ body: productname, price, categoryId, quantity?, ...]
    │
    ▼
  validate: !productname || !price || !categoryId
    │
    ├── field ขาด → 400
    │
    └── ครบ → create
         │
         ▼
  quantity = (null || undefined) ? 1 : quantity
         │
         ▼
  Product.create({...})
         │
         ├── duplicate name (11000) → 400
         ├── validation error → 400
         └── success → 201 + product
```

```
DECISION TREE:

  POST /api/products
    │
    ├── auth fail → 401
    ├── not admin → 403
    ├── missing required fields (productname/price/categoryId) → 400
    ├── duplicate productname → 400
    ├── validation error → 400
    └── success → 201 + { success: true, data: newProduct }
```

---

### updateProduct — PUT /api/products/:id (admin)

```
FLOW CHART:

  START: PUT /api/products/:id (authUser → adminOnly)
    │
    ▼
  [รับ body: productname?, price?, quantity?, ...]
    │
    ▼
  Product.findById(id)
    │
    ├── not found → 404
    │
    └── found
         │
         ▼
  [update เฉพาะ field ที่ !== undefined]
    │
    ├── quantity === null → set to 1
    ├── productname !== undefined → update
    ├── price !== undefined → update
    └── ... other fields
    │
    ▼
  foundProduct.save()
    │
    ├── duplicate name (11000) → 400
    ├── validation error → 400
    └── success → 200 + updated product
```

```
DECISION TREE:

  PUT /api/products/:id
    │
    ├── auth fail → 401
    ├── not admin → 403
    ├── product not found → 404
    ├── duplicate name → 400
    ├── validation error → 400
    └── success → 200 + { success: true, data: saveProduct }
```

---

### deleteProduct — DELETE /api/products/:id (admin)

```
FLOW CHART:

  START: DELETE /api/products/:id (authUser → adminOnly)
    │
    ▼
  Product.findById(id)
    │
    ├── not found → 404
    │
    └── found
         │
         ▼
  foundProduct.isActive = false   (soft delete)
         │
         ▼
  foundProduct.save()
         │
         └── success → 200 + "deactivated" message
    │
  catch(error) → next(error)
```

```
DECISION TREE:

  DELETE /api/products/:id
    │
    ├── auth fail → 401
    ├── not admin → 403
    ├── product not found → 404
    └── success → 200 + { success: true, message: "Product xxx deactivated" }
```

---

### getCategories — GET /api/categories

```
FLOW CHART:

  START: GET /api/categories (no auth)
    │
    ▼
  categories = await Category.find()
    │
    ├── length === 0 → 200 + { message: "No categories found", data: [] }
    │
    └── found → 200 + { success: true, data: categories }
    │
  catch(error) → next(error)
```

```
DECISION TREE:

  GET /api/categories
    │
    ├── DB error → next(error) → errorHandler → 500
    │
    ├── empty → 200 + empty array (not 404)
    │
    └── has data → 200 + categories array
```

---

### getCategory — GET /api/categories/:id

```
FLOW CHART:

  START: GET /api/categories/:id (no auth)
    │
    ▼
  id = req.params.id
    │
    ▼
  foundCategory = await Category.findById(id)
    │
    ├── not found → 404
    │
    └── found → 200 + { success: true, data: foundCategory }
    │
  catch(error) → next(error)
```

```
DECISION TREE:

  GET /api/categories/:id
    │
    ├── DB error → next(error) → errorHandler → 500
    ├── invalid ObjectId format → 400
    ├── not found → 404
    └── found → 200 + category data
```

---

### createCategory — POST /api/categories (no auth)

```
FLOW CHART:

  START: POST /api/categories (no auth)
    │
    ▼
  [รับ body: categoryname]
    │
    ▼
  validate: !categoryname
    │
    ├── ขาด → 400
    │
    └── ครบ
         │
         ▼
  Category.create({ categoryname })
         │
         ├── duplicate name (11000) → 400
         ├── validation error → 400
         └── success → 201 + category
```

```
DECISION TREE:

  POST /api/categories
    │
    ├── missing categoryname → 400
    ├── duplicate name → 400
    └── success → 201 + { success: true, data: newCategory }
```

---

### updateCategory — PUT /api/categories/:id (no auth)

```
FLOW CHART:

  START: PUT /api/categories/:id (no auth)
    │
    ▼
  [รับ body: categoryname]
    │
    ▼
  validate: !categoryname
    │
    ├── ขาด → 400
    │
    └── ครบ
         │
         ▼
  foundCategory = await Category.findById(id)
         │
         ├── not found → 404
         │
         └── found
              │
              ▼
  foundCategory.categoryname = categoryname
              │
              ▼
  foundCategory.save()
              │
              ├── duplicate name (11000) → 400
              └── success → 200 + updated category
```

```
DECISION TREE:

  PUT /api/categories/:id
    │
    ├── missing categoryname → 400
    ├── category not found → 404
    ├── duplicate name → 400
    └── success → 200 + { success: true, data: foundCategory }
```

---

### deleteCategory — DELETE /api/categories/:id (no auth)

```
FLOW CHART:

  START: DELETE /api/categories/:id (no auth)
    │
    ▼
  foundCategory = await Category.findById(id)
    │
    ├── not found → 404
    │
    └── found
         │
         ▼
  foundCategory.deleteOne()     (hard delete — จริง)
         │
         └── success → 200 + "deleted" message
    │
  catch(error) → next(error)
```

```
DECISION TREE:

  DELETE /api/categories/:id
    │
    ├── category not found → 404
    ├── category has products referencing it → orphaned categoryId ⚠️
    └── success → 200 + { success: true, message: "Category xxx deleted" }
```

> **Note:** deleteCategory ใช้ hard delete (`.deleteOne()`) — ต่างจาก product ที่ใช้ soft delete


