# คำถาม-คำตอบเกี่ยวกับ Frontend (Quiz & Q&A) — ฉบับละเอียด

> รวม **19 คำถาม** ครอบคลุม React, JSX, State/Context, Routing, API Calls, Tailwind, UI Components, Admin, Build  
> แต่ละข้อมี **คำตอบละเอียด** พร้อม Code ตัวอย่าง, ASCII Diagram, และ Flow การทำงาน

---

## สารบัญ

- [1. React Basics](#1-react-basics)
- [2. Components & JSX](#2-components--jsx)
- [3. State & Context](#3-state--context)
- [4. Routing](#4-routing)
- [5. Services & API Calls](#5-services--api-calls)
- [6. Styling (Tailwind CSS)](#6-styling-tailwind-css)
- [7. UI Components](#7-ui-components)
- [8. Admin Panel](#8-admin-panel)
- [9. Build & Deploy](#9-build--deploy)

---

## 1. React Basics

### Q: React คืออะไร ใช้ทำอะไรในโปรเจกต์นี้

**A:**

React คือ **JavaScript Library สำหรับสร้าง User Interface (UI)** พัฒนาโดย Facebook (Meta)

**React ≠ Framework:** React จัดการแค่ **View Layer** (สิ่งที่ผู้ใช้เห็นและโต้ตอบด้วย)  
ส่วน Router, State Management, API Calls ต้องใช้ library เพิ่มเติมเอง

```
⚠️ ความแตกต่างระหว่าง Library vs Framework:

Library (React):                          Framework (Angular/Vue):
┌──────────────────────┐                  ┌──────────────────────┐
│  คุณเรียก React      │                  │  Framework เรียกคุณ  │
│                      │                  │                      │
│  เลือกใช้แค่ส่วนที่   │                  │  ต้องใช้ทุกอย่างที่   │
│  ต้องการ             │                  │  Framework มีให้     │
│  Router? → ใส่เอง    │                  │  Router? → มีให้      │
│  State? → เลือกเอง   │                  │  HTTP? → มีให้        │
│  CSS? → ตามสบาย      │                  │  CLI? → มีให้         │
└──────────────────────┘                  └──────────────────────┘
```

**ในโปรเจกต์นี้ React ใช้ทำอะไรบ้าง:**

```text
1. แสดง UI Components:
   <NavBar />           ← แถบนำทาง
   <ProductCard />      ← การ์ดสินค้า
   <Pagination />       ← แบ่งหน้า
   <Button />           ← ปุ่มกด

2. จัดการ State:
   user (AuthContext)    ← สถานะล็อกอิน
   items (CartContext)   ← สินค้าในตะกร้า
   searchQuery (local)   ← คำค้นหา

3. เรียก API → อัปเดต UI:
   useEffect → fetch → setState → re-render
```

**React ทำงานยังไง — Virtual DOM:**

```
DOM แบบเดิม (Vanilla JS):
─────────────────────────
document.getElementById("root").innerHTML = "<h1>Hello</h1>";
→ ถ้าข้อมูลเปลี่ยน ต้องลบของเก่า → สร้างใหม่ทั้งอัน
→ ช้า โดยเฉพาะหน้าใหญ่ๆ

React (Virtual DOM):
─────────────────────
function App() {
  return <h1>Hello {name}</h1>;  // เขียน Declarative (บอกว่าอยากได้อะไร)
}

เมื่อ name เปลี่ยน:
1. React สร้าง Virtual DOM ใหม่ (ใน memory)
2. เปรียบเทียบกับ Virtual DOM เก่า (diffing)
3. คำนวณว่าส่วนไหนเปลี่ยน
4. อัปเดตเฉพาะส่วนนั้นใน real DOM
→ เร็ว - ไม่ต้องแตะส่วนที่ไม่เปลี่ยน
```

**Component Thinking — ทุกอย่างคือ Component:**

```jsx
// วิธีคิดแบบ React: แบ่ง UI เป็นส่วนย่อยๆ
// แต่ละส่วน = 1 Component → ประกอบกันเป็นหน้า

<NavBar />                          // ← แถบนำทาง
<main>
  <DCatalogScreen>                 // ← หน้ารายการสินค้า
    <CategoryFilter />             // ← ตัวกรองหมวด
    <div className="grid">
      <ProductCard />              // ← สินค้า 1 ชิ้น
      <ProductCard />              // ← reuse ได้
      <ProductCard />
    </div>
    <Pagination />                 // ← แบ่งหน้า
  </DCatalogScreen>
</main>
<DFooter />                        // ← ส่วนท้าย
```

**ข้อดีของ Component:**
- **Reusable:** ProductCard ใช้กี่ครั้งก็ได้
- **Maintainable:** แก้ ProductCard ที่เดียว → ทุกที่อัปเดต
- **Testable:** ทดสอบทีละ Component ได้

---

### Q: JSX คืออะไร

**A:**

JSX (JavaScript XML) คือ **ส่วนขยายของ JavaScript ที่ให้เขียน HTML-like syntax ในไฟล์ .jsx ได้**

**ทำไมต้อง JSX:**

```javascript
// ❌ ไม่ใช้ JSX — ต้องใช้ React.createElement() ทุกครั้ง
// ยาว, อ่านยาก, เขียนผิดง่าย
const heading = React.createElement(
  "h1",
  { className: "text-green", id: "title" },
  "Hello ",
  React.createElement("span", null, "World")
);

// ✅ ใช้ JSX — เขียนเหมือน HTML
// สั้น, อ่านง่าย, คุ้นตา
const heading = (
  <h1 className="text-green" id="title">
    Hello <span>World</span>
  </h1>
);
```

**JSX ≠ HTML — ข้อแตกต่างสำคัญ:**

```jsx
// 1. className แทน class (เพราะ class เป็น reserved word ใน JS)
// HTML:  <div class="container">
// JSX:   <div className="container">

// 2. JavaScript expression ใช้ {}
const name = "สมชาย";
const isLoggedIn = true;
return (
  <div>
    <h1>สวัสดี {name}</h1>                    {/* → "สวัสดี สมชาย" */}
    <p>วันนี้วันที่ {new Date().toLocaleDateString()}</p>
    {isLoggedIn && <span>ออนไลน์</span>}      {/* Conditional render */}
    {isLoggedIn ? "ล็อกอินแล้ว" : "ยังไม่ล็อกอิน"}
  </div>
);

// 3. Event handler ใช้ camelCase
<button onClick={handleClick}>กด</button>      {/* ✅ */}
<button onclick={handleClick}>กด</button>       {/* ❌ */}

// 4. style รับเป็น object (ไม่ใช่ string)
<div style={{ color: "red", fontSize: "16px" }}>ข้อความ</div>
//       ↑  {} = JS expression, { } = object

// 5. ปิด tag ทุกอัน (self-closing หรือมี children)
<img src="logo.png" alt="Logo" />              {/* ✅ */}
<br />                                          {/* ✅ */}
<input type="text" />                           {/* ✅ */}

// 6. Return ได้แค่ 1 parent
// ❌
return (
  <h1>Title</h1>
  <p>Desc</p>
);

// ✅ ใช้ Fragment
return (
  <>
    <h1>Title</h1>
    <p>Desc</p>
  </>
);
```

**JSX ถูกแปลงเป็น JavaScript ปกติ:**

```javascript
// สิ่งที่เราเขียน (JSX):
const element = <h1 className="greeting">Hello</h1>;

// สิ่งที่ถูกแปลง (JavaScript):
const element = React.createElement(
  "h1",
  { className: "greeting" },
  "Hello"
);

// Babel / Vite ทำการแปลงนี้ให้อัตโนมัติตอน build
```

**ในโปรเจกต์นี้ — JSX จริงจาก NavBar:**

```jsx
// NavBar.jsx
return (
  <nav className="sticky top-0 z-50 border-b border-[#ddd6c8] bg-[#fcfbf8] font-sans">
    <div className="mx-auto flex max-w-281.5 items-center justify-between px-4 md:px-8 py-3">
      {/* Logo */}
      <Link to="/" className="flex items-center gap-2 md:gap-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#d6d2c7] bg-white shadow-sm">
          <svg>...</svg>
        </div>
        <span className="text-[15px] font-bold tracking-wide">
          <span className="text-[#202020]">Juicy</span>
          <span className="text-[#2F9E57]">Healthy</span>
        </span>
      </Link>

      {/* Search + Cart + User */}
      <div className="flex items-center gap-2 md:gap-4">
        <Input placeholder="ค้นหาเมนู..." />
        <Link to="/cart"><ShoppingBag /></Link>
        {user ? <UserMenu /> : <LoginButton />}
      </div>
    </div>
  </nav>
);
```

---

### Q: Vite คืออะไร ทำไมต้องใช้

**A:**

Vite คือ **Build Tool สำหรับ Frontend สมัยใหม่** — ใช้แทน Webpack / Create React App (CRA)

**ความแตกต่าง:**

```
Development Server Startup:

CRA (Webpack):
┌────────────────────────────────────────────────────────┐
│  npm start                                             │
│     ↓                                                  │
│  Webpack เริ่ม bundle ทุกไฟล์ (100+ ไฟล์)              │
│     ↓                                                  │
│  รอจนกว่า Webpack จะ bundle เสร็จ → 20-30 วิ          │
│     ↓                                                  │
│  ถึงจะเห็นหน้าเว็บ                                      │
└────────────────────────────────────────────────────────┘

Vite:
┌────────────────────────────────────────────────────────┐
│  npm run dev                                           │
│     ↓                                                  │
│  Vite แบ่งเป็น 2 กลุ่ม:                                │
│    - Dependencies (node_modules) → Pre-bundle ก่อน     │
│    - Source code (components) → serve แบบ ESM โดยตรง   │
│     ↓                                                  │
│  < 1 วินาที → เห็นหน้าเว็บทันที                       │
└────────────────────────────────────────────────────────┘
```

| เรื่อง | CRA (Webpack) | Vite |
|-------|--------------|------|
| Dev start | 20-30 วิ → เห็นหน้าเว็บ | < 1 วิ |
| Hot reload | Rebuild ทั้งไฟล์ → ช้า | ES modules → เปลี่ยนเฉพาะไฟล์ |
| Config | ซ่อน (ต้อง eject) | ตั้งค่าเองใน vite.config.js |
| Build | Webpack bundle | Rollup bundle (เล็กกว่า) |
| TypeScript | ต้องตั้งค่าเพิ่ม | Built-in |

**Vite Config ของโปรเจกต์นี้:**

```javascript
// vite.config.js
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";       // ← React support
import tailwindcss from "@tailwindcss/vite";     // ← Tailwind CSS v4
import path from "path";

export default defineConfig({
  plugins: [
    react(),                                      // JSX → JS
    tailwindcss(),                                // Tailwind → CSS
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),        // ✅ @ = src/
    },
  },
});
```

**ข้อดีของ `@` alias (Path Alias):**

```javascript
// ❌ ไม่มี alias — path สัมพัทธ์ ยาว และสับสน
import { Button } from "../../../components/ui/button";
import { useAuth } from "../../../context/AuthContext";

// ✅ มี @ alias — path สั้น อ่านง่าย ไม่ต้องนับ folder
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
```

**เวลารันคำสั่ง:**

```bash
npm run dev    # → Vite Dev Server ที่ localhost:5173
npm run build  # → Vite Build → dist/
npm run preview # → ดู build ที่ localhost:4173
```

---

## 2. Components & JSX

### Q: Component คืออะไร แบ่งเป็นกี่ประเภท

**A:**

Component คือ **ส่วนประกอบของ UI ที่แยกออกจากกันเป็นชิ้นๆ** — แต่ละชิ้นมีหน้าที่และความรับผิดชอบของตัวเอง

**หลักการ: "Do one thing and do it well"** — 1 Component = 1 หน้าที่

**เปรียบเทียบกับ LEGO:**

```text
LEGO Brick (Component เดี่ยว)       LEGO Set (Page/Feature)
─────────────────────               ─────────────────────
  Button Brick                       Millennium Falcon
  Card Brick                          ├── ฐาน (Layout)
  Input Brick                         ├── ปืน (Button)
  Avatar Brick                        ├── ห้องคนขับ (Card)
                                      └── นักบิน (Avatar)

  ใช้ประกอบกันเป็นสิ่งที่ใหญ่ขึ้น
```

**ในโปรเจกต์นี้ Component แบ่งเป็น 4 ประเภท:**

```text
1. UI Components ── Reusable Components ที่เล็กที่สุด
   ┌────────────────────────────────────────────┐
   │  Button  │  Card  │  Input  │  Avatar      │
   │  Pagination  │  ProductCard  │  SkeletonLoader │
   └────────────────────────────────────────────┘
   ใช้ซ้ำได้ทุกที่, ไม่ผูกกับ logic เฉพาะ

2. Layout Components ── โครงสร้างของหน้า
   ┌────────────────────────────────────────────┐
   │  NavBar     ← แถบนำทางด้านบน              │
   │  DFooter    ← ส่วนท้าย                     │
   │  AdminLayout ← Sidebar + Content           │
   └────────────────────────────────────────────┘
   ควบคุมโครงสร้างโดยรวมของหน้า

3. Page Components ── 1 Component = 1 URL
   ┌────────────────────────────────────────────┐
   │  DHomeScreen           ←  /               │
   │  DCatalogScreen        ←  /catalog        │
   │  DProductDetailScreen  ←  /product/:id    │
   │  DLoginScreen          ←  /login          │
   │  DCartCheckoutScreen   ←  /cart           │
   │  DProfileScreen        ←  /profile        │
   │  DBmiScreen            ←  /bmi            │
   │  AdminDashboard        ←  /admin          │
   └────────────────────────────────────────────┘
   รวม UI Components + Logic + API Calls

4. Context Providers ── แชร์ State ทั้ง App
   ┌────────────────────────────────────────────┐
   │  AuthProvider    ← user, login, logout     │
   │  CartProvider    ← items, add, remove      │
   └────────────────────────────────────────────┘
   ห่อหุ้มทั้ง App ให้ Component ต่างๆ ใช้ข้อมูลร่วมกัน
```

**ตัวอย่าง Component Hierarchy ของ DCatalogScreen:**

```jsx
// DCatalogScreen.jsx — Page Component
const DCatalogScreen = () => {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [page, setPage] = useState(1);

  useEffect(() => {
    getCategories().then(setCategories);
    getProducts({ page }).then(res => setProducts(res.data));
  }, [page]);

  return (
    <div>
      {/* Category Filter — inline UI */}
      <div className="flex gap-2">
        <button onClick={() => setPage(1)}>ทั้งหมด</button>
        {categories.map(cat => (
          <button key={cat._id} onClick={() => filterByCategory(cat._id)}>
            {cat.categoryname}
          </button>
        ))}
      </div>

      {/* Product Grid — ใช้ ProductCard UI Component */}
      <div className="grid grid-cols-4 gap-6">
        {products.map(product => (
          <ProductCard                     // ← UI Component
            key={product._id}
            item={product}
            categories={categories}
            onNavigate={(id) => navigate(`/product/${id}`)}
          />
        ))}
      </div>

      {/* Pagination — ใช้ Pagination UI Component */}
      <Pagination                       // ← UI Component
        currentPage={page}
        totalPages={totalPages}
        onPageChange={setPage}
      />
    </div>
  );
};
```

---

### Q: Props คืออะไร

**A:**

Props (Properties) คือ **ข้อมูลที่ส่งจาก Parent Component → Child Component**  
เหมือนการส่ง **argument เข้า function**

```javascript
// Function ปกติ
function greet(name, age) {
  return `สวัสดี ${name} อายุ ${age}`;
}
greet("สมชาย", 25);

// React Component — Props เหมือน argument
function Welcome({ name, age }) {
  return <h1>สวัสดี {name} อายุ {age}</h1>;
}
<Welcome name="สมชาย" age={25} />;
```

**Props ส่งอะไรได้บ้าง:**

```jsx
// 1. String — ใช้ ""
<Button variant="outline">กด</Button>

// 2. Number — ใช้ {}
<AgeDisplay age={25} />

// 3. Boolean — ถ้า true ส่งแค่ชื่อ prop
<Button disabled />
<Button disabled={true} />    // เหมือนกัน

// 4. Object/Array — ใช้ {}
<ProductCard item={{ name: "ไก่ปั่น", price: 89 }} />

// 5. Function (Callback) — ใช้ {}
<Button onClick={() => alert("คลิก")} />
<SearchBar onChange={(value) => setSearch(value)} />

// 6. JSX (children) — อยู่ระหว่าง opening/closing tag
<Button>
  <span>ไอคอน</span> กดที่นี่    // ← children
</Button>
```

**Props 2 แบบใน Component:**

```jsx
// แบบ Destructure (แนะนำ) — อ่านง่าย, รู้ทันทีว่า props มีอะไร
const Button = ({ variant = "default", size = "md", children, onClick }) => {
  return <button className={`btn-${variant} btn-${size}`} onClick={onClick}>
    {children}
  </button>;
};

// แบบ Props Object — ต้อง props.xxx ทุกครั้ง
const Button = (props) => {
  return <button className={`btn-${props.variant}`} onClick={props.onClick}>
    {props.children}
  </button>;
};
```

**Props กับ State ต่างกันยังไง:**

```text
PARENT
  │
  │  ส่ง Props (อ่านได้อย่างเดียว)
  │  [variant="outline", onClick={fn}]
  ▼
CHILD (Button)
  │
  │  มี State ของตัวเอง (useState)
  │  [isPressed=false]
  │
  │  Props เปลี่ยนจากข้างนอก → Child re-render
  │  State เปลี่ยนจากข้างใน → Child re-render
```

| | Props | State |
|--|-------|-------|
| ใครเป็นคนเปลี่ยน | Parent Component | Component ตัวเอง (setState) |
| Child เปลี่ยนเองได้ไหม | ❌ ไม่ได้ (read-only) | ✅ ได้ |
| ใช้เก็บอะไร | Config, callback, ข้อมูลคงที่ | ข้อมูลที่เปลี่ยนตาม user action |
| เปรียบ | 参数ที่ส่งเข้า function | ตัวแปรภายใน function |

**Props ในโปรเจกต์นี้ — ตัวอย่างจริง:**

```jsx
// Pagination — รับ props เพื่อควบคุม
<Pagination
  currentPage={currentPage}     // หน้าปัจจุบัน (number)
  totalPages={totalPages}        // หน้าทั้งหมด (number)
  onPageChange={setCurrentPage}  // callback (function)
/>

// ProductCard — รับข้อมูลสินค้า
<ProductCard
  item={product}                // object
  categories={categories}       // array
  onNavigate={(id) => navigate(`/product/${id}`)}  // callback
/>

// Input — รับ props เหมือน HTML input
<Input
  placeholder="ค้นหาเมนู..."
  value={searchQuery}
  onChange={e => setSearchQuery(e.target.value)}
  onKeyDown={handleSearch}
  className="h-10 w-30"
/>
```

**การ Spread Props (ประหยัด code):**

```jsx
// ถ้า props เยอะ → ใช้ spread operator
const user = { name: "สมชาย", email: "test@test.com", role: "admin" };

// ❌ ส่งทีละ prop
<UserProfile name={user.name} email={user.email} role={user.role} />

// ✅ Spread ทั้ง object
<UserProfile {...user} />

// หรือเพิ่ม prop เพิ่ม
<UserProfile {...user} isOnline={true} />
```

---

## 3. State & Context

### Q: State ใน React คืออะไร

**A:**

State คือ **ข้อมูลที่เปลี่ยนแปลงได้ภายใน Component** — เมื่อ state เปลี่ยน React จะ re-render Component อัตโนมัติ

**State ทำงานยังไง:**

```javascript
import { useState } from "react";

function Counter() {
  // useState(0) → [ค่าปัจจุบัน, ฟังก์ชันเปลี่ยนค่า]
  const [count, setCount] = useState(0);

  const handleClick = () => {
    setCount(count + 1);       // ← อัปเดต state
    // เมื่อ setCount → React รู้ว่า count เปลี่ยน
    // → re-render Component นี้ใหม่
    // → แสดง count ใหม่บน UI
  };

  return (
    <div>
      <p>นับ: {count}</p>
      <button onClick={handleClick}>+1</button>
    </div>
  );
}
```

**Flow การทำงานเมื่อ State เปลี่ยน:**

```
User คลิก "+1"
    │
    ▼
handleClick() ถูกเรียก
    │
    ▼
setCount(count + 1)  ← ขอเปลี่ยน state
    │
    ▼
React ตรวจสอบ: "count เปลี่ยนจาก 0 → 1"
    │
    ▼
React สร้าง Virtual DOM ใหม่
    │
    ▼
React เปรียบเทียบ Virtual DOM เก่า ↔ ใหม่ (Diffing)
    │
    ├── count: 0 → 1 → เปลี่ยน!
    │
    ▼
React อัปเดต <p>นับ: 1</p> ใน real DOM เท่านั้น
(ไม่ต้องแตะ <button> เพราะไม่ได้เปลี่ยน)
```

**ตัวอย่าง State ในโปรเจกต์นี้:**

```javascript
// SearchBar — state พื้นฐาน
const [searchQuery, setSearchQuery] = useState("");

// User พิมพ์ → setSearchQuery → input อัปเดต → UI เปลี่ยน
<Input
  value={searchQuery}
  onChange={(e) => setSearchQuery(e.target.value)}
/>

// DCatalogScreen — state หลายตัว
const [categories, setCategories] = useState([]);     // หมวดหมู่
const [products, setProducts] = useState([]);          // สินค้า
const [isLoading, setIsLoading] = useState(true);      // กำลังโหลด
const [error, setError] = useState(null);              // error
const [currentPage, setCurrentPage] = useState(1);     // หน้าปัจจุบัน
const [selectedCategory, setSelectedCategory] = useState(""); // หมวดที่เลือก
```

**State Rules:**

```javascript
// 1. อย่า setState โดยตรง — ใช้ setter function เสมอ
// ❌
count = count + 1;

// ✅
setCount(count + 1);

// 2. State update เป็น async — ค่าใหม่จะไม่เปลี่ยนทันที
const [count, setCount] = useState(0);
setCount(count + 1);
console.log(count);   // ← 0 (ค่าเก่า)
// ต้องรอบครั้งถัดไปถึงเห็นค่าใหม่

// 3. ถ้า state ใหม่ขึ้นกับ state เก่า — ใช้ functional update
setCount(prev => prev + 1);
// ป้องกันปัญหา race condition เมื่อ setCount ติดๆกัน

// 4. Object/Array state — ต้องสร้าง object/array ใหม่
const [user, setUser] = useState({ name: "สมชาย", age: 25 });

// ❌ แก้ไข object เดิม
user.age = 26;
setUser(user);           // React ไม่เห็นว่าเปลี่ยน!

// ✅ สร้าง object ใหม่
setUser({ ...user, age: 26 });  // spread + override

// Array
const [items, setItems] = useState([1, 2, 3]);
setItems([...items, 4]);         // เพิ่ม
setItems(items.filter(i => i > 1));  // ลบ
```

---

### Q: Context API ทำงานยังไงในโปรเจกต์นี้

**A:**

Context API คือ **ระบบแชร์ State ระหว่าง Component โดยไม่ต้องส่ง Props ผ่าน Component ที่ไม่เกี่ยวข้อง**

**ปัญหาที่ Context แก้ — Prop Drilling:**

```text
❌ ก่อนใช้ Context — ส่ง props ผ่าน Component ที่ไม่เกี่ยวข้อง

App (มี user)
  │
  ├── NavBar ← ต้องใช้ user → ต้องส่ง props
  │
  └── Main
       └── Sidebar
            └── UserMenu ← ต้องใช้ user → ต้องส่ง props อีก
                 └── Avatar ← ต้องใช้ user → ส่งต่ออีก!

→ Layout, Main, Sidebar, UserMenu ไม่ได้ใช้ user เลย
→ แต่ต้องรับ props แล้วส่งต่อ! (Prop Drilling)

✅ หลังใช้ Context — Component เรียกใช้ตรงๆ

AuthContext.Provider (เก็บ user)
  │
  ├── NavBar ← useAuth().user
  │
  └── Main
       └── Sidebar
            └── UserMenu ← useAuth().user
                 └── Avatar ← useAuth().user

→ Component ที่ไม่เกี่ยวข้องไม่ต้องรับ props
→ Component ที่ต้องการแค่ useContext() เรียกใช้
```

**Provider Hierarchy ใน main.jsx:**

```jsx
// main.jsx — wrapper layers
ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <AuthProvider>          // ← Context ชั้นนอกสุด (user state)
      <CartProvider>        // ← Context ชั้นใน (ใช้ AuthContext)
        <RouterProvider router={router} />
      </CartProvider>
    </AuthProvider>
  </React.StrictMode>
);
```

**Data Flow — Context สื่อสารกันยังไง:**

```
AuthContext
─────────────────────────────────────────────────────
State: { user, loading }
Functions: { handleLogin, handleLogout, updateUser }

     │
     │ เมื่อ user เปลี่ยน (login/logout)
     │ CartProvider จะ detect via useEffect
     ▼

CartContext
─────────────────────────────────────────────────────
State: { items, subtotal, total, cartLoading }
Functions: { addItem, incrementQty, decrementQty, removeItem, clearCart }

     │
     │ Component ต่างๆ ใช้ useCart() เพื่ออ่าน/เขียน
     ▼

Component ที่ subscribe Context:
  NavBar                ← ใช้ user.name + items.length
  PrivateRoute          ← เช็ค user (มี → แสดง child)
  DCartCheckoutScreen   ← ใช้ items, subtotal, incrementQty
  DProfileScreen        ← ใช้ user, updateUser
```

**AuthContext — โค้ดเต็ม:**

```javascript
// AuthContext.jsx — จัดการ user state ทั้ง App
const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // ตอนเริ่ม App: เช็คว่ามี Cookie ล็อกอินอยู่ไหม
  useEffect(() => {
    const checkUser = async () => {
      try {
        const response = await getMe();
        setUser(response.data || response);
      } catch {
        setUser(null);  // ไม่มี token → guest
      } finally {
        setLoading(false);  // โหลดเสร็จ → แสดง UI จริง
      }
    };
    checkUser();
  }, []);

  // ล็อกอิน: API → ได้ Cookie → ดึง profile → setUser
  const handleLogin = async (email, password) => {
    await login(email, password);
    const userData = await getMe();
    setUser(userData.data || userData);
  };

  // ล็อกเอาท์: API → clear cookie → setUser(null)
  const handleLogout = async () => {
    try { await logout(); }
    finally { setUser(null); }
  };

  return (
    <AuthContext.Provider value={{
      user,           // { _id, firstname, email, role }
      loading,        // true/false
      handleLogin,    // fn(email, password)
      handleLogout,   // fn()
      updateUser      // fn(data) → merge user
    }}>
      {loading ? <SkeletonLoader /> : children}
      {/* ← โหลด user ยังไม่เสร็จ → แสดง skeleton */}
    </AuthContext.Provider>
  );
};

// Custom Hook — สะดวกกว่าการ useContext โดยตรง
export const useAuth = () => {
  return useContext(AuthContext);
};
```

**การใช้งาน Context ใน Component:**

```javascript
// NavBar.jsx — ใช้ context แบบ component ไหนก็ได้
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/useCart";

function NavBar() {
  const { user, handleLogout } = useAuth();     // ← จาก AuthContext
  const { items } = useCart();                    // ← จาก CartContext

  const totalQty = items.reduce((sum, item) => sum + item.qty, 0);

  return (
    <nav>
      <Link to="/">JuicyHealthy</Link>

      {user ? (
        <div className="flex gap-4">
          <span>สวัสดี {user.firstname}</span>
          <span>ตะกร้า: {totalQty} ชิ้น</span>
          {user.role === "admin" && <Link to="/admin">Admin</Link>}
          <button onClick={handleLogout}>ออกจากระบบ</button>
        </div>
      ) : (
        <Link to="/login">เข้าสู่ระบบ</Link>
      )}
    </nav>
  );
}
```

---

### Q: useEffect() คืออะไร

**A:**

useEffect คือ **Hook ที่ให้เราทำ "side effect" ใน Component** — สิ่งที่เกิดขึ้นหลัง Component render เสร็จ

**Side Effect คืออะไร:**

```text
Pure Function (ไม่มี side effect):            Side Effect (normal React):
────────────────────────────                 ────────────────────────────
function add(a, b) {                         function App() {
  return a + b;                                 useEffect(() => {
}                                                  fetch("/api/data")  ← side effect
                                               }, []);
// input → output → ไม่มีอะไรเกินนี้        }
// ไม่เรียก API, ไม่เปลี่ยน DOM              // เรียก API → เปลี่ยน state → re-render
```

**useEffect Syntax:**

```javascript
useEffect(() => {
  // โค้ดที่อยากให้เกิดหลัง Component render
  // เช่น เรียก API, setInterval, addEventListener

  return () => {
    // Cleanup (optional) — ทำงานตอน Component ถูกทำลาย
    // เช่น clearInterval, removeEventListener
  };
}, [dependency]);  // ← array ของตัวแปรที่ useEffect "พึ่งพา"
```

**3 รูปแบบการใช้งาน:**

```javascript
// █████████████████████████████████████████████████████████████████
// รูปแบบ 1: [] — ทำงานครั้งเดียว (Component Mount)
// █████████████████████████████████████████████████████████████████

useEffect(() => {
  // ทำงานหลังจาก Component render รอบแรกเท่านั้น
  // ไม่ทำงานซ้ำอีก
  getCategories().then(res => setCategories(res.data));
}, []);
// ↑ empty array = ไม่มี dependency → ทำงานแค่ครั้งเดียว

// ใช้ตอน: โหลดข้อมูลครั้งแรก, subscribe event, set timer
// DCatalogScreen — โหลด categories
// AuthContext — เช็คว่าล็อกอินอยู่ไหม

// █████████████████████████████████████████████████████████████████
// รูปแบบ 2: [dep1, dep2] — ทุกครั้งที่ dependency เปลี่ยน
// █████████████████████████████████████████████████████████████████

useEffect(() => {
  getProducts({ categoryId, page }).then(res => {
    setProductList(res.data);
  });
}, [categoryId, page]);
// ↑ เมื่อ categoryId หรือ page เปลี่ยน → ดึงข้อมูลใหม่

// ใช้ตอน: filter, search, pagination, watch ค่าที่เปลี่ยน
// DCatalogScreen — filter ตามหมวด + เปลี่ยนหน้า

// █████████████████████████████████████████████████████████████████
// รูปแบบ 3: return cleanup — ตอน Component Unmount
// █████████████████████████████████████████████████████████████████

useEffect(() => {
  const timer = setInterval(() => {
    console.log(" ticking...");
  }, 1000);

  return () => {
    clearInterval(timer);  // ← ป้องกัน memory leak
    // ถ้าไม่มี cleanup → timer ยังทำงานอยู่ แม้ component จะหายไปแล้ว
  };
}, []);
```

**ตัวอย่าง useEffect จริงในโปรเจกต์นี้:**

```javascript
// 1. AuthContext — เช็ค user ตอนเริ่ม App
useEffect(() => {
  const checkUserLoggedIn = async () => {
    try {
      const response = await getMe();
      setUser(response.data || response);
    } catch {
      setUser(null);  // ไม่มี token หรือ token หมดอายุ
    } finally {
      setLoading(false);
    }
  };
  checkUserLoggedIn();
}, []);
// ทำงานครั้งเดียวตอน App โหลด
// ถ้า user ล็อกอินแล้ว → setUser(data)
// ถ้ายัง → setUser(null) → แสดงหน้า Login

// 2. CartContext — โหลดตะกร้าเมื่อ user เปลี่ยน
useEffect(() => {
  const loadCartData = async () => {
    if (authLoading) return;
    if (!user) { setItems([]); return; }  // guest → ตะกร้าว่าง
    try {
      const res = await getCart();
      setItems(normalizeItems(res.data?.items));
    } catch (err) {
      console.error("Load cart failed", err);
    }
  };
  loadCartData();
}, [user, authLoading]);
// user เปลี่ยน (login/logout) → โหลดตะกร้าใหม่

// 3. DCatalogScreen — filter + pagination
useEffect(() => {
  const fetchProducts = async () => {
    setIsLoading(true);
    try {
      const response = await getProducts({
        categoryId: selectedCategory || undefined,
        page: currentPage,
        limit: 8,
      });
      setProductList(response.data || []);
      setTotalPages(response.pagination?.totalPages || 1);
    } catch (err) {
      setError("ไม่สามารถโหลดข้อมูลได้");
    } finally {
      setIsLoading(false);
    }
  };
  fetchProducts();
  window.scrollTo({ top: 0, behavior: "smooth" });  // เลื่อนขึ้นบน
}, [selectedCategory, currentPage]);
// เลือกหมวดใหม่ หรือเปลี่ยนหน้า → fetch สินค้าใหม่

// 4. NavBar — ปิด dropdown เมื่อคลิกข้างนอก
useEffect(() => {
  if (!isProfileOpen) return;

  const handleClickOutside = (e) => {
    if (profileRef.current && !profileRef.current.contains(e.target)) {
      setIsProfileOpen(false);
    }
  };

  document.addEventListener("mousedown", handleClickOutside);
  return () => {
    document.removeEventListener("mousedown", handleClickOutside);
    // cleanup — ลบ event listener เมื่อ Component ถูกทำลาย
  };
}, [isProfileOpen]);
```

---

## 4. Routing

### Q: React Router ทำงานยังไงในโปรเจกต์นี้

**A:**

React Router (react-router-dom) คือ **ระบบเปลี่ยนหน้าเว็บโดยไม่รีเฟรชทั้งหน้า**  
— หรือที่เรียกว่า SPA (Single Page Application)

**SPA vs MPA:**

```
Traditional Website (MPA — Multi Page Application):
───────────────────────────────────────────────────
User คลิก "เมนู" → Browser ส่ง request → Server ส่ง HTML ใหม่ → หน้า reload
User คลิก "ตะกร้า" → Browser ส่ง request → Server ส่ง HTML ใหม่ → หน้า reload
→ ทุกครั้งที่เปลี่ยนหน้า → โหลดทรัพยากรใหม่ทั้งหมด → ช้า

React SPA (Single Page Application):
────────────────────────────────────
User คลิก "เมนู" → React Router เปลี่ยน Component → ไม่ reload!
User คลิก "ตะกร้า" → React Router เปลี่ยน Component → ไม่ reload!
→ โหลด resources รอบเดียว → เปลี่ยนแค่เนื้อหา → เร็ว
```

**Router Config ใน main.jsx — โครงสร้างเต็ม:**

```javascript
const router = createBrowserRouter([
  // ============================================================
  // 1. ADMIN ROUTES — ต้องเป็น admin เท่านั้น
  // ============================================================
  {
    element: <AdminRoute />,                // ← Guard: เช็ค role === "admin"
    children: [
      {
        path: "/admin",                     // ← Layout มี Sidebar + Content
        element: <AdminLayout />,
        children: [
          { index: true, element: <AdminDashboard /> },      // /admin
          { path: "products", element: <AdminProducts /> },   // /admin/products
          { path: "orders", element: <AdminOrders /> },       // /admin/orders
          { path: "customers", element: <AdminCustomers /> },  // /admin/customers
        ],
      },
    ],
  },
  // ============================================================
  // 2. USER ROUTES — หน้าเว็บหลัก
  // ============================================================
  {
    path: "/",
    element: <App />,                       // ← Layout: NavBar + Footer
    children: [
      // Public — ทุกคนเข้าถึงได้
      { path: "/", element: <DHomeScreen /> },
      { path: "/catalog", element: <DCatalogScreen /> },
      { path: "/product/:id", element: <DProductDetailScreen /> },
      { path: "/bmi", element: <DBmiScreen /> },
      { path: "/etc1", element: <DEtc1Screen /> },
      { path: "/etc2", element: <DEtc2Screen /> },
      { path: "/etc3", element: <DEtc3Screen /> },
      { path: "/etc4", element: <DEtc4Screen /> },

      // Guest only — เฉพาะคนที่ยังไม่ล็อกอิน
      {
        element: <GuestRoute />,             // ← Guard
        children: [
          { path: "/login", element: <DLoginScreen /> },
          { path: "/register", element: <DRegisterScreen /> },
        ],
      },

      // Private — ต้องล็อกอินเท่านั้น
      {
        element: <PrivateRoute />,           // ← Guard
        children: [
          { path: "/cart", element: <DCartCheckoutScreen /> },
          { path: "/payment", element: <DPaymentScreen /> },
          { path: "/payment-success", element: <DPaymentSuccessScreen /> },
          { path: "/tracking", element: <DTrackingScreen /> },
          { path: "/profile", element: <DProfileScreen /> },
        ],
      },
    ],
  },
]);
```

**Outlet — จุดที่ Content เปลี่ยน:**

```jsx
// App.jsx — Layout หลัก
function App() {
  return (
    <div className="min-h-screen bg-[#f8f6f1]">
      <NavBar />                   {/* ← แสดงทุกหน้า */}
      <main>
        <Outlet />                 {/* ← เนื้อหาเปลี่ยนตาม Route */}
      </main>
      <DFooter />                  {/* ← แสดงทุกหน้า */}
    </div>
  );
}

// เมื่อ Route เปลี่ยน → React Router เปลี่ยน <Outlet /> content
// /         → DHomeScreen
// /catalog  → DCatalogScreen
// /cart     → DCartCheckoutScreen
// NavBar และ DFooter ไม่ต้อง re-render!
```

**Link, NavLink, useNavigate:**

```jsx
// 1. <Link> — เปลี่ยนหน้า (เหมือน <a>)
import { Link } from "react-router-dom";

<Link to="/catalog">ไปหน้าร้านค้า</Link>
<Link to="/product/123">ดูสินค้า</Link>
<Link to="/cart" className="text-green-600">ตะกร้า</Link>

// 2. <NavLink> — เหมือน Link แต่บอกได้ว่าหน้านี้ active หรือเปล่า
import { NavLink } from "react-router-dom";

<NavLink
  to="/catalog"
  className={({ isActive }) =>
    isActive
      ? "border-b-2 border-green-600 font-bold text-green-700"  // active
      : "text-gray-500 hover:text-gray-800"                      // inactive
  }
>
  เมนู
</NavLink>

// 3. useNavigate() — เปลี่ยนหน้าแบบ programmatic (จาก code)
import { useNavigate } from "react-router-dom";

function LoginButton() {
  const navigate = useNavigate();

  const handleLogin = async () => {
    // ... ล็อกอินสำเร็จ
    navigate("/catalog");         // ← ไปหน้าเมนู
  };

  const handleCancel = () => {
    navigate(-1);                 // ← ย้อนกลับ 1 หน้า
  };
}

// 4. useParams() — อ่าน Route Parameters
import { useParams } from "react-router-dom";

function DProductDetailScreen() {
  const { id } = useParams();     // ← /product/123 → id = "123"

  useEffect(() => {
    getProductById(id).then(setProduct);
  }, [id]);
}
```

---

### Q: Route Guards (PrivateRoute, GuestRoute, AdminRoute) ทำงานยังไง

**A:**

Route Guards = **Component ที่เช็คว่า User มีสิทธิเข้าหน้านี้ไหม**  
— เหมือน รปภ. หน้าประตู: "แสดงบัตรก่อน"

```text
ระบบรักษาความปลอดภัยหน้าเว็บ:

                                         ┌────────────┐
User พิมพ์ URL ─────────────────────────▶│  🚧 Guard  │
                                         └──────┬─────┘
                                                 │
                                    ┌────────────┼────────────┐
                                    ▼            ▼            ▼
                              ┌──────────┐ ┌──────────┐ ┌──────────┐
                              │ มีสิทธิ   │ │ loading  │ │ ไม่มี    │
                              │          │ │          │ │ สิทธิ   │
                              └────┬─────┘ └────┬─────┘ └────┬─────┘
                                   ▼            ▼            ▼
                              ┌──────────┐ ┌──────────┐ ┌──────────┐
                              │ แสดง     │ │ รอโหลด  │ │ เปลี่ยน  │
                              │ เนื้อหา   │ │ (null)   │ │ ทางไป   │
                              │ <Outlet/> │ │          │ │ หน้า     │
                              └──────────┘ └──────────┘ │ อื่น     │
                                                         └──────────┘
```

**โค้ด Guard แต่ละตัว:**

```javascript
// Guard 1: PrivateRoute — ต้องล็อกอิน
// ใช้กับ: /cart, /payment, /profile, /tracking
export const PrivateRoute = () => {
  const { user, loading } = useAuth();

  // 1. กำลังโหลด → ไม่แสดงอะไร (รอ fetch user)
  if (loading) return null;

  // 2. มี user → แสดงหน้าที่ขอ
  if (user) return <Outlet />;

  // 3. ไม่มี user → ส่งไปหน้า login
  return <Navigate to="/login" replace />;
  // replace = ไม่บันทึก history ของหน้านี้
  // (user กด back จะไม่กลับมา)
};

// Guard 2: GuestRoute — เฉพาะคนที่ยังไม่ล็อกอิน
// ใช้กับ: /login, /register
export const GuestRoute = () => {
  const { user, loading } = useAuth();

  if (loading) return null;

  // ยังไม่ล็อกอิน → แสดงหน้า login/register
  if (!user) return <Outlet />;

  // ล็อกอินแล้ว → ส่งกลับหน้าแรก (login ไม่มีประโยชน์)
  return <Navigate to="/" replace />;
};

// Guard 3: AdminRoute — ต้อง role === "admin"
// ใช้กับ: /admin, /admin/products, /admin/orders
export const AdminRoute = () => {
  const { user, loading } = useAuth();

  if (loading) return null;

  // user + role=admin → แสดง admin panel
  if (user && user.role === "admin") return <Outlet />;

  // ไม่ใช่ admin → ส่งกลับหน้าแรก
  return <Navigate to="/" replace />;
};
```

**Flow การทำงาน:**

```text
🚶 User ยังไม่ล็อกอิน → พิมพ์ URL:

/catalog     → Public       → DCatalogScreen ✅
/login       → GuestRoute   → !user → DLoginScreen ✅
/register    → GuestRoute   → !user → DRegisterScreen ✅
/cart        → PrivateRoute → !user → Navigate to /login 🔀
/profile     → PrivateRoute → !user → Navigate to /login 🔀
/admin       → AdminRoute   → !user → Navigate to / 🔀

🙋 User ล็อกอินแล้ว (user = {...}):

/catalog     → Public       → DCatalogScreen ✅
/login       → GuestRoute   → user → Navigate to / 🔀
/cart        → PrivateRoute → user → DCartCheckoutScreen ✅
/profile     → PrivateRoute → user → DProfileScreen ✅
/admin       → AdminRoute   → user.role === "user" → Navigate to / 🔀

🛡️ Admin ล็อกอิน (user.role === "admin"):

/admin       → AdminRoute   → admin → AdminDashboard ✅
/admin/products → AdminRoute → admin → AdminProducts ✅
```

**ทำไมต้องมี Guard:**

```text
❌ ไม่มี Guard:
   User รู้ URL → พิมพ์ /admin → เห็นหน้า admin!
   → ตกแต่งราคาสินค้า → ลบ user คนอื่น → ระบบพัง!

✅ มี Guard:
   User รู้ URL → พิมพ์ /admin → Guard เช็ค
   → role !== "admin" → Navigate to /
   → ปลอดภัย
```

---

## 5. Services & API Calls

### Q: Frontend เรียก API ยังไง

**A:**

Frontend เรียก API ผ่านฟังก์ชัน `fetchApi()` ใน `src/utils/api.js`  
— เป็น **wrapper รอบ `fetch()`** ที่จัดการ common configs ให้

**ทำไมต้องมี wrapper:**

```javascript
// ❌ ถ้าเรียก fetch() โดยตรง — ซ้ำ, เผลอลืมของสำคัญ
const res1 = await fetch("http://localhost:3000/api/products", {
  credentials: "include",        // ← ลืมบ่อย → 401
  headers: { "Content-Type": "application/json" }
});

const res2 = await fetch("http://localhost:3000/api/carts", {
  method: "POST",
  credentials: "include",        // ← เขียนซ้ำทุกครั้ง
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(data)
});

// ❌ error handling ก็ซ้ำ
if (!res1.ok) {
  const err = await res1.json();
  throw new Error(err.message);
}

// ✅ ใช้ fetchApi() — เขียนครั้งเดียว ใช้ทุกที่
const products = await fetchApi("/products");            // GET
const cart = await fetchApi("/carts", {                   // POST
  method: "POST",
  body: JSON.stringify({ productId, quantity })
});
// fetchApi จัดการ credentials, headers, error handling ให้!
```

**fetchApi() — โค้ดเต็มพร้อมอธิบาย:**

```javascript
// src/utils/api.js
const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

export const fetchApi = async (endpoint, options = {}) => {
  // 1. รวม config
  const config = {
    ...options,                                       // method, body ที่ส่งมา
    credentials: "include",                           // ✅ ส่ง Cookie เสมอ
    headers: {
      "Content-Type": "application/json",             // ✅ บอก backend ว่าส่ง JSON
      ...options.headers,                             // merge header เพิ่มเติม
    },
  };

  try {
    // 2. เรียก fetch
    const response = await fetch(`${BASE_URL}${endpoint}`, config);

    // 3. เช็คว่า success หรือ error
    if (!response.ok) {
      // ลอง parse error message
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || "Error from server");
    }

    // 4. แปลง JSON → JS Object ส่งกลับ
    return await response.json();

  } catch (error) {
    console.error(`API Error (${endpoint}):`, error.message);
    throw error;  // ส่ง error ต่อให้ Component จัดการ
  }
};
```

**Services — เรียก API แยกตามกลุ่ม:**

```javascript
// src/services/auth.js — Auth
export const register = async (userData) =>
  fetchApi("/users", { method: "POST", body: JSON.stringify(userData) });

export const login = async (email, password) =>
  fetchApi("/users/login", { method: "POST", body: JSON.stringify({ email, password }) });

export const logout = async () =>
  fetchApi("/users/logout", { method: "POST" });

// src/services/product.js — Products
export const getProducts = async (params = {}) => {
  // Filter undefined/null/"" values
  const clean = Object.fromEntries(
    Object.entries(params).filter(([_, v]) => v != null && v !== "")
  );
  const qs = new URLSearchParams(clean).toString();
  return await fetchApi(`/products${qs ? `?${qs}` : ""}`);
};
export const getProductById = async (id) => fetchApi(`/products/${id}`);
export const createProduct = async (data) =>
  fetchApi("/products", { method: "POST", body: JSON.stringify(data) });
export const updateProduct = async (id, data) =>
  fetchApi(`/products/${id}`, { method: "PUT", body: JSON.stringify(data) });
export const deleteProduct = async (id) =>
  fetchApi(`/products/${id}`, { method: "DELETE" });

// src/services/category.js — Categories
export const getCategories = async () => fetchApi("/categories");
export const createCategory = async (data) =>
  fetchApi("/categories", { method: "POST", body: JSON.stringify(data) });

// src/services/cart.js — Cart
export const getCart = async () => fetchApi("/carts");
export const addCart = async (productId, quantity = 1) =>
  fetchApi("/carts", { method: "POST", body: JSON.stringify({ productId, quantity }) });
export const updateCartItem = async (productId, quantity) =>
  fetchApi("/carts", { method: "PUT", body: JSON.stringify({ productId, quantity }) });
export const clearCart = async () => fetchApi("/carts", { method: "DELETE" });

// src/services/order.js — Orders (primary payment API; CartContext.clearCart fires on success)
export const createOrder = async (orderData) =>
  fetchApi("/orders/checkout", { method: "POST", body: JSON.stringify(orderData) });
export const getMyOrders = async () => fetchApi("/orders");
export const payOrder = async (id) =>
  fetchApi(`/orders/${id}`, { method: "PUT", body: JSON.stringify({ status: "Paid" }) });
export const getOrderById = async (id) => fetchApi(`/orders/${id}`);
export const cancelOrder = async (id) =>
  fetchApi(`/orders/${id}`, { method: "PUT", body: JSON.stringify({ status: "Canceled" }) });

// src/services/user.js — User Profile
export const getMe = async () => fetchApi("/users/profile");
export const updateMe = async (data) =>
  fetchApi("/users/me", { method: "PUT", body: JSON.stringify(data) });
export const getAddresses = async () => fetchApi("/users/me/addresses");
export const createAddress = async (data) =>
  fetchApi("/users/me/addresses", { method: "POST", body: JSON.stringify(data) });
export const updateAddress = async (id, data) =>
  fetchApi(`/users/me/addresses/${id}`, { method: "PUT", body: JSON.stringify(data) });
export const deleteAddress = async (id) =>
  fetchApi(`/users/me/addresses/${id}`, { method: "DELETE" });
export const changePassword = async (data) =>
  fetchApi("/users/me/password", { method: "PUT", body: JSON.stringify(data) });

// src/services/admin.js — Admin
export const getAdminStats = async () => fetchApi("/admin/stats");
export const getAllUsers = async () => fetchApi("/users");
export const getAdminOrders = async () => fetchApi("/admin/orders");
export const getAdminProducts = async () => fetchApi("/admin/products");
export const deleteUser = async (id) =>
  fetchApi(`/users/${id}`, { method: "DELETE" });
export const updateUser = async (id, data) =>
  fetchApi(`/users/${id}`, { method: "PUT", body: JSON.stringify(data) });
```

**เรียกใช้ Service ใน Component:**

```javascript
// DCatalogScreen.jsx — เรียก service ใน useEffect
const DCatalogScreen = () => {
  const [productList, setProductList] = useState([]);
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  // โหลดหมวดหมู่
  useEffect(() => {
    getCategories()
      .then(res => setCategories(res.data || res))
      .catch(err => console.error("Error fetching categories:", err));
  }, []);

  // โหลดสินค้า (เปลี่ยนตามหมวด + หน้า)
  useEffect(() => {
    const fetchProducts = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await getProducts({
          categoryId: selectedCategory || undefined,
          page: currentPage,
          limit: 8,
        });
        setProductList(response.data || response);
      } catch (err) {
        setError("ไม่สามารถโหลดข้อมูลสินค้าได้");
      } finally {
        setIsLoading(false);
      }
    };

    fetchProducts();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [selectedCategory, currentPage]);

  // Loading state → Skeleton
  if (isLoading) return <SkeletonLoader />;

  // Error state → แสดง error
  if (error) return <div className="text-red-500">{error}</div>;

  // Success → render
  return (
    <div className="grid grid-cols-4 gap-6">
      {productList.map(product => (
        <ProductCard
          key={product._id}
          item={product}
          categories={categories}
          onNavigate={(id) => navigate(`/product/${id}`)}
        />
      ))}
    </div>
  );
};
```

---

### Q: URLSearchParams คืออะไร ใช้ทำอะไร

**A:**

URLSearchParams คือ **API ใน Browser สำหรับสร้างและจัดการ Query String** (`?key=value&key2=value2`)

**ทำไมต้องใช้:**

```javascript
// ❌ การ拼接 Query String ด้วยมือ — เสี่ยง error
const page = 1;
const limit = 8;
const keyword = "ไก่ปั่น";

// ต้องนึกถึง:
// 1. ตัวแรกต้อง ?  ตัวต่อไปต้อง &
// 2. encode ค่าพิเศษ (ช่องว่าง, ภาษาไทย)
// 3. ถ้า value ไม่มี → ไม่ต้องเพิ่ม

let qs = `?page=${page}&limit=${limit}`;
if (keyword) qs += `&productname=${encodeURIComponent(keyword)}`;
// → "?page=1&limit=8&productname=%E0%B9%84%E0%B8%81%E0%B9%88%E0%B8%9B%E0%B8%B1%E0%B9%88%E0%B8%99"
// → ยาว, อ่านยาก, เผลอผิดตรง encodeURIComponent ได้

// ✅ ใช้ URLSearchParams — cleaner, ปลอดภัย
const params = new URLSearchParams({ page, limit });
if (keyword) params.set("productname", keyword);
const qs = params.toString();
// → "page=1&limit=8&productname=%E0%B9%84%E0%B8%81%E0%B9%88%E0%B8%9B%E0%B8%B1%E0%B9%88%E0%B8%99"
// → encode อัตโนมัติ, ไม่ต้องคิดเรื่อง ? หรือ &
```

**Methods ของ URLSearchParams:**

```javascript
const params = new URLSearchParams();

// เพิ่ม
params.append("page", "1");
params.append("limit", "8");

// ตั้งค่า (ถ้ามีอยู่แล้ว → แทนที่)
params.set("page", "2");

// อ่านค่า
params.get("page");        // "2"
params.get("limit");       // "8"
params.get("notfound");    // null

// เช็คว่ามี key ไหม
params.has("page");        // true
params.has("categoryId");  // false

// ลบ
params.delete("limit");

// อ่านทั้งหมด
params.toString();         // "page=2"

// for...of
for (const [key, value] of params) {
  console.log(key, value);
}
```

**ในโปรเจกต์นี้ — getProducts พร้อม filter:**

```javascript
// product.js
export const getProducts = async (params = {}) => {
  // ขั้นตอน 1: ลบค่าที่เป็น null / undefined / empty string
  // เพราะ backend จะเอาไป filter — ถ้าส่ง "" ไปจะหาของไม่เจอ
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([_, value]) =>
      value != null && value !== ""
    )
  );

  // ขั้นตอน 2: สร้าง query string
  const queryString = new URLSearchParams(cleanParams).toString();

  // ขั้นตอน 3: ถ้ามี query → ต่อท้าย URL
  const endpoint = queryString ? `/products?${queryString}` : "/products";

  return await fetchApi(endpoint);
};

// ตัวอย่างการเรียกใช้:
getProducts({
  categoryId: "abc123",
  page: 1,
  limit: 8,
  productname: "",
  minPrice: null,
})
// → cleanParams = { categoryId: "abc123", page: "1", limit: "8" }
// → URL: /products?categoryId=abc123&page=1&limit=8
```

**URLSearchParams อ่านจาก URL ปัจจุบัน:**

```javascript
// useSearchParams() — React Hook สำหรับอ่าน/เขียน query string
import { useSearchParams } from "react-router-dom";

function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  // อ่านค่า
  const keyword = searchParams.get("q") || "";
  const page = Number(searchParams.get("page")) || 1;

  // ตั้งค่า
  const search = (query) => {
    setSearchParams({ q: query, page: "1" });
    // → URL เปลี่ยนเป็น ?q=อกไก่&page=1 โดยไม่รีเฟรช
  };
}
```

---

## 6. Styling (Tailwind CSS)

### Q: Tailwind CSS คืออะไร

**A:**

Tailwind CSS คือ **Utility-first CSS Framework** — เขียน style โดยใช้ class name ที่มีความหมาย  
แทนที่จะเขียน CSS selector แล้ว定義 property เราใช้ class สำเร็จรูปเลย

**เปรียบเทียบ:**

```html
<!-- ❌ CSS แบบดั้งเดิม (BEM / Semantic CSS) -->
<!-- ต้องคิดชื่อ class → ต้อง switch ระหว่าง .css กับ .html -->
<style>
  .product-card {
    background: white;
    border-radius: 12px;
    padding: 20px;
    box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  }
  .product-card__title {
    font-size: 18px;
    font-weight: 700;
    color: #1a1a1a;
  }
  .product-card__price {
    font-size: 16px;
    color: #5c8254;
    font-weight: 800;
  }
</style>

<div class="product-card">
  <h2 class="product-card__title">อกไก่ปั่น</h2>
  <p class="product-card__price">89 บาท</p>
</div>

<!-- ✅ Tailwind — เขียน class ใน HTML เลย -->
<!-- ไม่ต้องคิดชื่อ, ไม่ต้องเปิดไฟล์ CSS แยก -->
<div class="bg-white rounded-xl p-5 shadow-md">
  <h2 class="text-lg font-bold text-gray-900">อกไก่ปั่น</h2>
  <p class="text-base font-extrabold text-[#5c8254]">89 บาท</p>
</div>
```

**ข้อดีของ Tailwind:**

```text
1. ไม่ต้องคิดชื่อ class
   ❌ .product-card-wrapper__inner-container--active
   ✅ <div className="flex gap-4 p-4 bg-white">

2. CSS ไม่บวม
   Tailwind ตัด CSS class ที่ไม่ได้ใช้ออกตอน build (purge)
   → production CSS เล็กมาก (< 10KB)

3. ดีไซน์一致
   ใช้ design system เดียวกัน:
   - spacing: p-1, p-2, p-4, p-8 (4px, 8px, 16px, 32px)
   - colors: bg-green-500, text-gray-900 (palette เดียวกันทั้ง App)
   - responsive: md:flex, lg:grid-cols-4

4. ไม่ต้อง switch ไฟล์
   แก้ style ใน JSX เลย → ไม่ต้องเปิด .css แยก
```

**Tailwind Config ในโปรเจกต์นี้:**

```javascript
// vite.config.js — ใช้ @tailwindcss/vite plugin
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],  // ← Tailwind Vite plugin
});
```

```css
/* src/index.css */
@import "tailwindcss";
@import "tw-animate-css";

@theme {
  --font-sans: 'Prompt', ui-sans-serif, system-ui, sans-serif;
  /* ↑ กำหนด font หลักเป็น Prompt (ภาษาไทย) */
}
```

**Utility Class ที่ใช้บ่อยในโปรเจกต์:**

| ประเภท | Class | ความหมาย |
|--------|-------|----------|
| **Display** | `flex`, `grid`, `hidden` | จัดรูปแบบการแสดง |
| **Flex** | `flex-col`, `items-center`, `justify-between` | จัดเรียง flex |
| **Grid** | `grid-cols-1`, `md:grid-cols-4`, `gap-6` | Responsive grid |
| **Padding** | `p-4`, `px-8`, `py-3` | Padding (16px, 32px, 12px) |
| **Margin** | `m-2`, `mt-4`, `mx-auto` | Margin |
| **Width/Height** | `w-full`, `h-10`, `max-w-6xl`, `min-h-screen` | ขนาด |
| **Background** | `bg-white`, `bg-[#f8f6f1]`, `bg-green-50` | สีพื้น |
| **Text** | `text-lg`, `font-bold`, `text-gray-500`, `text-center` | ตัวอักษร |
| **Border** | `rounded-xl`, `border`, `border-gray-100` | ขอบ/มุม |
| **Shadow** | `shadow-sm`, `shadow-xl` | เงา |
| **Hover** | `hover:bg-green-50`, `hover:scale-105` | เมื่อเมาส์วาง |
| **Transition** | `transition-all`, `duration-300` | animation |
| **Responsive** | `md:flex`, `lg:grid-cols-4`, `sm:hidden` | ตามขนาดจอ |
| **Custom** | `text-[#5c8254]`, `w-[200px]` | ค่าเฉพาะ (ใช้ `[]`) |

**ตัวอย่างจริงจาก NavBar:**

```jsx
<nav className="sticky top-0 z-50 border-b border-[#ddd6c8] bg-[#fcfbf8] font-sans">
  <div className="mx-auto flex max-w-281.5 items-center justify-between px-4 md:px-8 py-3">
    <!-- flex: จัดแนวนอน, justify-between: กระจุยซ้าย-ขวา, items-center: กลาง -->
    <!-- px-4: padding 16px (mobile), md:px-8: 32px (desktop) -->
  </div>
</nav>
```

---

### Q: Responsive Design ในโปรเจกต์นี้ทำยังไง

**A:**

ใช้ **Tailwind Breakpoints (Responsive Prefixes)** — class จะเปิด/ปิดตามขนาดหน้าจอ

**ขนาด Breakpoints:**

```text
          Mobile           Tablet         Desktop         Wide
            │                │               │              │
     ───────sm:640px────md:768px────lg:1024px────xl:1280px────
            │                │               │              │
   default    │    sm:      │  md:        │  lg:        │  xl:
  (no prefix) │  (>=640px)  │ (>=768px)   │ (>=1024px)  │ (>=1280px)
```

**การอ่าน Responsive Class:**

```jsx
// md:flex
// ↑ prefix ↑ utility
// ความหมาย: ถ้าหน้าจอ >= 768px → ใช้ flex
// ถ้า < 768px → ไม่มี flex (เหมือน display: none)
<div className="flex flex-col md:flex-row gap-4">
  ↑ mobile    ↑ tablet+
    column      row
```

**ตัวอย่างจาก NavBar:**

```jsx
// เมนู — Mobile: ซ่อน (hidden) → Desktop: แสดง (md:flex)
<div className="hidden md:flex items-center gap-7 text-[13px] font-bold">
  <NavLink to="/">หน้าหลัก</NavLink>
  <NavLink to="/catalog">เมนู</NavLink>
  <NavLink to="/bmi">BMI & TDEE</NavLink>
</div>

// Hamburger — Mobile: แสดง → Desktop: ซ่อน
<button className="md:hidden p-1 text-[#8e8a83]">
  {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
</button>

// Logo — Mobile: ซ่อน → Desktop: แสดง
<Link to="/" className="hidden md:flex items-center gap-2">
  JuicyHealthy
</Link>

// Search — Mobile: ซ่อน → Desktop: แสดง
<div className="relative hidden sm:block">
  <Input placeholder="ค้นหาเมนู..." />
</div>
```

**Responsive Grid (DCatalogScreen):**

```jsx
// Mobile:   1 คอลัมน์ (grid-cols-1)
// Tablet:   2 คอลัมน์ (md:grid-cols-2)
// Desktop:  3 คอลัมน์ (lg:grid-cols-3)
// Wide:     4 คอลัมน์ (xl:grid-cols-4)
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
  {productList.map(product => (
    <ProductCard key={product._id} item={product} />
  ))}
</div>
```

**Responsive Admin Dashboard:**

```jsx
// stat cards — Mobile: 1 แถว → Desktop: 4 คอลัมน์
<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
  <StatCard title="รายได้" value="฿12,450" />
  <StatCard title="คำสั่งซื้อ" value="48" />
  <StatCard title="สินค้า" value="20" />
  <StatCard title="ผู้ใช้" value="10" />
</div>
```

**SkeletonLoader — loading animation:**

```jsx
<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 w-full">
  {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
    <div key={i} className="bg-white p-4 rounded-2xl border border-stone-200">
      <div className="aspect-square rounded-xl bg-stone-200 animate-pulse" />
      <div className="h-6 w-3/4 rounded-md bg-stone-200 animate-pulse mt-4" />
      <div className="h-4 w-1/2 rounded-md bg-stone-200 animate-pulse mt-2" />
    </div>
  ))}
</div>
```

---

## 7. UI Components

### Q: shadcn/ui คืออะไร

**A:**

shadcn/ui คือ **Collection of Reusable Components ที่สร้างด้วย Tailwind CSS + Radix UI**  
แต่ **ไม่ใช่ npm package** — เรา **คัดลอก code** มาวางในโปรเจกต์

```text
shadcn/ui ≠ npm install
─────────────────────────

npm package:                            shadcn/ui:
┌──────────────────────┐               ┌──────────────────────┐
│  npm install          │               │  npx shadcn add      │
│  import { Button }    │               │  → คัดลอก button.jsx │
│  from "@lib/button"    │               │     มาไว้ในโปรเจกต์  │
│                      │               │                      │
│  ❌ เปลี่ยนยาก         │               │  ✅ เปลี่ยนได้เต็มที่  │
│  ❌ dependency บวม    │               │  ✅ ไม่มี dependency  │
│  ❌ อัปเดตตามเขา      │               │  ✅ ควบคุม code เอง   │
└──────────────────────┘               └──────────────────────┘

ข้อดี: เราเป็นเจ้าของ code 100% → แก้ได้ตามต้องการ
```

**Components จาก shadcn/ui ในโปรเจกต์นี้:**

```text
src/components/ui/
├── button.jsx       ← ปุ่มกด (default, outline, ghost, destructive)
├── card.jsx         ← การ์ด (Card, CardHeader, CardContent, CardFooter)
├── input.jsx        ← ช่องกรอกข้อความ
└── avatar.jsx       ← รูปโปรไฟล์ + fallback
```

**Button Component — ใช้ class-variance-authority (cva) จัด variant:**

```javascript
// button.jsx
import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

// cva = function ที่ return className ตาม variant ที่เลือก
const buttonVariants = cva(
  // Base style — ทุก variant มี
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-md text-sm font-medium whitespace-nowrap transition-all outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90",
        destructive: "bg-destructive text-white hover:bg-destructive/90",
        outline: "border bg-background shadow-xs hover:bg-accent",
        secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-9 px-4 py-2",
        sm: "h-8 rounded-md px-3",
        lg: "h-10 rounded-md px-6",
        icon: "size-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

function Button({ className, variant = "default", size = "default", asChild = false, ...props }) {
  const Comp = asChild ? Slot.Root : "button";
  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}
```

**วิธีการใช้ Button ในโปรเจกต์:**

```jsx
// default — สีพื้น
<Button>เริ่มต้น</Button>

// outline — เส้นขอบ
<Button variant="outline">ยกเลิก</Button>

// destructive — สีแดง (ลบ, ถาวร)
<Button variant="destructive">ลบสินค้า</Button>

// sizes
<Button size="sm">เล็ก</Button>
<Button size="lg">ใหญ่</Button>

// custom style เพิ่ม
<Button className="px-10 py-7 rounded-2xl font-bold text-lg shadow-xl">
  สำรวจเมนูของเรา
</Button>

// disabled
<Button disabled>รอสักครู่...</Button>

// icon button
<Button variant="outline" size="icon">
  <ShoppingBag className="h-4 w-4" />
</Button>
```

---

### Q: ProductCard Component มีโครงสร้างยังไง

**A:**

ProductCard คือ Component ที่แสดงสินค้า 1 ชิ้นบนหน้า Catalog — ใช้ซ้ำหลายๆ ครั้งใน Grid

**โครงสร้าง ProductCard:**

```
┌─────────────────────────────────┐
│  🖼️ รูปสินค้า                    │
│                                 │
│     [Best Seller] ← tag        │
│                                 │
│  ถ้าสินค้าหมด: "สินค้าหมด"      │
│  overlay + blur                 │
├─────────────────────────────────┤
│  หมวดหมู่ (อกไก่ปั่น)             │
│  ชื่อสินค้า (อกไก่ปั่น ข้าวกล้อง) │
│  คำอธิบาย (บรรทัดเดียว)          │
│                                 │
│  [420 kcal] [Protein 40g]       │
├─────────────────────────────────┤
│  ราคา 89 บาท    ดูรายละเอียด →  │
│                 หรือ             │
│                 SOLD OUT        │
│                 หรือ             │
│                 เหลือ 3 ชิ้น!    │
└─────────────────────────────────┘
```

**โค้ดเต็ม (ไม่มี comment — ดูตามโครงสร้างบน):**

```jsx
const ProductCard = ({ item, categories, onNavigate }) => {
  const categoryName = categories.find(
    (c) => c._id === item.categoryId
  )?.categoryname || "ทั่วไป";

  return (
    <div onClick={() => onNavigate(item._id)}
         className="bg-white rounded-xl overflow-hidden border border-gray-100 hover:shadow-xl hover:border-[#5c8254]/30 transition-all duration-300 group cursor-pointer flex flex-col h-full relative">
      <div className="h-56 sm:h-64 bg-white relative flex items-center justify-center overflow-hidden">
        {item.quantity === 0 && (
          <div className="absolute inset-0 bg-white/50 backdrop-blur-[2px] flex items-center justify-center z-10">
            <span className="bg-red-500 text-white font-black px-4 py-1.5 rounded-md text-sm shadow-sm rotate-[-10deg]">สินค้าหมด</span>
          </div>
        )}
        {item.imageUrl ? (
          <img src={item.imageUrl} alt={item.productname}
               className={`w-full h-full object-contain transition-transform duration-500 group-hover:scale-105 ${item.quantity === 0 ? "opacity-50 grayscale" : ""}`} />
        ) : (
          <span className="text-gray-400 text-xs italic font-serif text-center px-4">[ Image: {item.productname} ]</span>
        )}
        {item.tag && (
          <span className="absolute top-4 left-4 px-2.5 py-1 rounded-md text-[10px] font-black text-white bg-[#5c8254] uppercase tracking-wider shadow-sm z-20">{item.tag}</span>
        )}
      </div>
      <div className="p-5 flex flex-col flex-1 justify-between">
        <div>
          <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">{categoryName}</span>
          <h3 className={`font-bold mb-2 transition-colors text-lg leading-tight line-clamp-2 ${item.quantity === 0 ? "text-gray-400" : "text-gray-800 group-hover:text-[#5c8254]"}`}>{item.productname}</h3>
          {item.desc && <p className="text-xs text-gray-500 mb-4 line-clamp-2 leading-relaxed">{item.desc}</p>}
          <div className="flex flex-wrap gap-1.5 mb-4">
            {item.kcal > 0 && <span className="font-semibold bg-lime-50 text-xs text-lime-500 px-2 py-0.5 rounded-md">{item.kcal} kcal</span>}
            {item.protein && item.protein !== "0" && <span className="font-semibold bg-rose-50 text-xs text-rose-500 px-2 py-0.5 rounded-md">Protein {item.protein}</span>}
          </div>
        </div>
        <div className="flex items-center justify-between pt-4 mt-auto border-t border-gray-50">
          <span className="text-xl font-black leading-none text-gray-900">{item.price?.toLocaleString()} บาท</span>
          {item.quantity === 0 ? <span className="text-red-400 font-bold text-[11px] bg-red-50 px-2 py-1 rounded-md">SOLD OUT</span>
          : item.quantity > 0 && item.quantity <= 5 ? <span className="text-orange-500 animate-pulse text-[10px] font-bold">เหลือเพียง {item.quantity} ชิ้น!</span>
          : <span className="text-gray-400 group-hover:text-[#5c8254] transition-colors text-[11px] font-bold flex items-center gap-1">ดูรายละเอียด<span className="text-[14px] transition-transform group-hover:translate-x-1">→</span></span>}
        </div>
      </div>
    </div>
  );
};
```

---

## 8. Admin Panel

### Q: Admin Panel มีโครงสร้างยังไง

**A:**

Admin Panel แยกจาก User App โดยสมบูรณ์ — มี Layout, Route, Guard ของตัวเอง

**โครงสร้าง Admin:**

```text
URL: /admin
Guard: AdminRoute (ต้อง role === "admin")

Layout:
┌──────────────────────────────────────────────┐
│  ┌──────────────┬───────────────────────────┐ │
│  │  SIDEBAR     │  CONTENT (<Outlet />)     │ │
│  │              │                           │ │
│  │  ● Dashboard │  ┌─────────────────────┐  │ │
│  │  ● Products  │  │  Stat Cards         │  │ │
│  │  ● Orders    │  │  Recent Orders      │  │ │
│  │  ● Customers │  │  Chart (recharts)   │  │ │
│  │              │  └─────────────────────┘  │ │
│  └──────────────┴───────────────────────────┘ │
└──────────────────────────────────────────────┘
```

**AdminLayout — Sidebar + Content:**

```jsx
const AdminLayout = () => {
  return (
    <div className="flex min-h-screen bg-gray-50 font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-stone-200 flex flex-col">
        {/* Logo */}
        <div className="p-6 border-b border-stone-100">
          <Link to="/admin" className="text-xl font-bold text-stone-800">
            ⚡ JuicyHealthy
          </Link>
          <p className="text-xs text-stone-400 mt-1 font-medium">Admin Panel</p>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          <NavLink to="/admin" end
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-bold transition-colors ${
                isActive
                  ? "bg-emerald-50 text-emerald-700"
                  : "text-stone-500 hover:bg-stone-50"
              }`
            }>
            📊 Dashboard
          </NavLink>
          <NavLink to="/admin/products"
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-bold transition-colors ${
                isActive
                  ? "bg-emerald-50 text-emerald-700"
                  : "text-stone-500 hover:bg-stone-50"
              }`
            }>
            🛒 สินค้า
          </NavLink>
          <NavLink to="/admin/orders"
            className={({ isActive }) => `...`}>
            📦 ออเดอร์
          </NavLink>
          <NavLink to="/admin/customers"
            className={({ isActive }) => `...`}>
            👥 ลูกค้า
          </NavLink>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-auto">
        <Outlet />  {/* ← เปลี่ยนตาม Route ลูก */}
      </main>
    </div>
  );
};
```

**Admin Pages:**

| Page | Path | API | ฟังก์ชัน |
|------|------|-----|----------|
| **Dashboard** | `/admin` | `GET /admin/stats` | แสดงยอดขาย, ออเดอร์, สินค้า, ผู้ใช้ |
| **Products** | `/admin/products` | `CRUD /products` | เพิ่ม/แก้ไข/ลบสินค้า + modal |
| **Orders** | `/admin/orders` | `GET /admin/orders` | ดูออเดอร์ทั้งหมด + ขยายรายละเอียด |
| **Customers** | `/admin/customers` | `GET /users`, `DELETE /users/:id` | จัดการผู้ใช้ + inline edit |

**AdminDashboard — stat cards:**

```jsx
const AdminDashboard = () => {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    getAdminStats()
      .then(res => setStats(res))
      .catch(err => console.error(err));
  }, []);

  if (!stats) {
    return <div className="text-center py-20 text-stone-400">⏳ กำลังโหลด...</div>;
  }

  return (
    <div>
      <h1 className="text-2xl font-black text-stone-800 mb-8">ภาพรวมร้านค้า</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="รายได้รวม"
          value={`฿${stats.totalRevenue?.toLocaleString()}`}
          icon="💰"
          bg="bg-emerald-50"
        />
        <StatCard
          title="คำสั่งซื้อ"
          value={stats.totalOrders}
          icon="📦"
          bg="bg-blue-50"
        />
        <StatCard
          title="สินค้า"
          value={stats.totalProducts}
          icon="🛒"
          bg="bg-amber-50"
        />
        <StatCard
          title="ผู้ใช้"
          value={stats.totalUsers}
          icon="👥"
          bg="bg-purple-50"
        />
      </div>

      {/* Recent Orders Table */}
      <div className="mt-10 bg-white rounded-xl border border-stone-200 p-6">
        <h2 className="text-lg font-bold text-stone-800 mb-4">ออเดอร์ล่าสุด</h2>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-stone-400 text-xs uppercase">
              <th className="pb-3">ลูกค้า</th>
              <th className="pb-3">ยอดรวม</th>
              <th className="pb-3">สถานะ</th>
            </tr>
          </thead>
          <tbody>
            {mockOrders.map(order => (
              <tr key={order.id} className="border-t border-stone-100">
                <td className="py-3 font-medium">{order.customer}</td>
                <td className="py-3">฿{order.total}</td>
                <td className="py-3">
                  <span className={`px-2 py-1 rounded-md text-xs font-bold ${
                    order.status === "Delivered" ? "bg-green-100 text-green-700" :
                    order.status === "Shipped" ? "bg-blue-100 text-blue-700" :
                    "bg-amber-100 text-amber-700"
                  }`}>{order.status}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
```

---

## 9. Build & Deploy

### Q: Build process ของ Vite เป็นยังไง

**A:**

`npm run build` → Vite ใช้ Rollup (bundler) ทำ:

```
Source Code                        Build Output
───────────                        ─────────────

src/
├── main.jsx         ─┐
├── App.jsx          ─┤
├── components/      ─┤  Rollup
│   ├── NavBar.jsx   ─┤  (Tree Shaking +     →  dist/
│   ├── ProductCard  ─┤   Minification +        ├── index.html
│   └── ...          ─┤   Code Splitting)       └── assets/
├── context/         ─┤                            ├── index.a1b2.js
├── services/        ─┤                            ├── index.c3d4.css
├── utils/           ─┤                            └── chunk.e5f6.js
└── index.css        ─┘

สิ่งที่ Rollup ทำ:
1. Tree Shaking — ตัด code ที่ไม่ได้ใช้ (import แต่ไม่เรียก)
2. Minification — ลบ comment, whitespace, เปลี่ยนชื่อตัวแปรให้สั้น
3. Code Splitting — แยก vendor code (react, react-dom) กับ app code
4. Asset Hashing — เพิ่ม hash (index.a1b2.js) → cache busting
```

**Output Structure:**

```text
dist/                          ← Production build
├── index.html                 ← หน้า HTML หลัก
├── favicon.svg                ← ไอคอน
├── assets/
│   ├── index.abc123.js        ← JS ที่รวมแล้ว (tree-shaken, minified)
│   ├── index.abc123.css       ← CSS ที่รวมแล้ว
│   └── chunk.def456.js        ← Lazy-loaded chunk (split code)
```

**Vite Config:**

```javascript
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { "@": path.resolve(__dirname, "src") },
  },
  build: {
    outDir: "dist",          // Output folder
    sourcemap: false,        // ไม่สร้าง sourcemap (production)
    chunkSizeWarningLimit: 500, // Warn ถ้า chunk > 500KB
  },
});
```

### Q: Vercel Deploy สำหรับ Frontend ต้องตั้งค่าอะไร

**A:**

```text
Vercel Dashboard → Add New Project → เลือก GitHub Repo

Framework Preset: Vite (Vercel detect อัตโนมัติ)
Root Directory: ./
Build Command: npm run build
Output Directory: dist
Install Command: npm install
```

**Environment Variables:**

```bash
VITE_API_URL=https://your-backend.onrender.com/api
```

**vercel.json (สำหรับ SPA Routing + API Proxy):**

```json
{
  "rewrites": [
    {
      "source": "/api/:path*",
      "destination": "https://group5-ecommerce-backend.onrender.com/api/:path*"
    },
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

**การทำงาน:** `https://frontend.vercel.app/api/products` → Vercel forward → `https://backend.render.com/api/products`

---

## 📊 สรุป: จำนวนคำถามทั้งหมด

| หมวด | จำนวนข้อ |
|------|---------|
| 1. React Basics | 3 |
| 2. Components & JSX | 2 |
| 3. State & Context | 3 |
| 4. Routing | 2 |
| 5. Services & API Calls | 2 |
| 6. Styling (Tailwind) | 2 |
| 7. UI Components | 2 |
| 8. Admin Panel | 1 |
| 9. Build & Deploy | 2 |
| **รวม** | **19 ข้อ** |
