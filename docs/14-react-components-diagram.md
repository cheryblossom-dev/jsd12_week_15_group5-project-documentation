# React Components Diagram — โครงสร้างส่วนประกอบ Frontend

> อธิบาย **Component Tree** ของ React frontend ตั้งแต่ root ถึง leaf

---

## 🌳 Component Tree เต็มระบบ

```
main.jsx
  │
  └── AuthProvider
      └── (context: user, loading, handleLogin, handleLogout)
          │
          └── CartProvider
              └── (context: items, addItem, incrementQty, ...)
                  │
                  └── RouterProvider
                      │
                      ├── AdminRoute → AdminLayout (path: /admin)
                      │     ├── AdminDashboard (path: /admin/)
                      │     ├── AdminProducts (path: /admin/products)
                      │     └── AdminOrders (path: /admin/orders)
                      │
                      └── App → Layout (path: /)
                            │
                            ├── NavBar (Sticky top bar)
                            │     ├── Logo + Navigation Links
                            │     ├── Search Input
                            │     ├── Cart Button (Badge)
                            │     └── User Menu (Profile / Login)
                            │
                            ├── <Outlet /> (Page Content)
                            │     │
                            │     ├── DHomeScreen (/)
                            │     ├── DCatalogScreen (/catalog)
                            │     │     ├── Category Filter Buttons
                            │     │     ├── ProductCard[]
                            │     │     └── Pagination
                            │     ├── DProductDetailScreen (/product/:id)
                            │     │     ├── Quantity Selector
                            │     │     └── Add to Cart Button
                            │     ├── DLoginScreen (/login) [GuestRoute]
                            │     ├── DRegisterScreen (/register) [GuestRoute]
                            │     ├── DCartCheckoutScreen (/cart) [PrivateRoute]
                            │     ├── DPaymentScreen (/payment) [PrivateRoute]
                            │     ├── DPaymentSuccessScreen (/payment-success) [PrivateRoute]
                            │     ├── DTrackingScreen (/tracking) [PrivateRoute]
                            │     ├── DProfileScreen (/profile) [PrivateRoute]
                            │     │     ├── Edit Profile Form
                            │     │     ├── Change Password Form
                            │     │     └── Address CRUD
                            │     ├── DBmiScreen (/bmi)
                            │     └── DEtc[1-4]Screen (/etc1 - /etc4)
                            │
                            └── DFooter (Footer)
```

---

## 🧩 Component จำแนกตามประเภท

### 1. Providers (Context Wrappers)

```
┌──────────────────────────────────────────────────────────────────┐
│  Provider            │  เก็บข้อมูลอะไร                           │
├──────────────────────────────────────────────────────────────────┤
│  AuthProvider        │  user object, loading, handleLogin,       │
│                      │  handleLogout, updateUser                 │
├──────────────────────────────────────────────────────────────────┤
│  CartProvider        │  items[], subtotal, total, cartLoading,   │
│                      │  addItem, incrementQty, decrementQty,     │
│                      │  removeItem, clearCart                    │
└──────────────────────────────────────────────────────────────────┘
```

**การทำงานของ Context flow:**

```
┌─────────────┐         ┌──────────────┐         ┌──────────────┐
│  AuthProvider│         │  CartProvider │         │  Pages       │
│             │         │              │         │              │
│  user = null│──── ───▶│  items = []  │──── ───▶│  DHomeScreen │
│  loading=true│  user   │              │  items  │  DCatalogScr │
│             │  ready  │  load cart   │  ready  │  DCartCheck  │
│  handleLogin│         │  from API    │         │  ...         │
│  handleLogout│         │              │         │              │
└─────────────┘         └──────────────┘         └──────────────┘

เมื่อ user ล็อกอิน:
1. AuthProvider เรียก /users/profile → ได้ user
2. CartProvider เห็น user เปลี่ยน → เรียก /carts → ได้ items
3. หน้า CartCheckout ใช้ items จาก CartContext
```

---

### 2. Route Guards (Protected Routes)

```
┌────────────────────────────────────────────────────────────────────┐
│  Guard Component     │  เงื่อนไข               │  เปลี่ยนทางไป     │
├────────────────────────────────────────────────────────────────────┤
│  GuestRoute          │  ถ้า !user → แสดง child  │  / (หน้าแรก)    │
│                      │  ถ้า user → ไป /         │                  │
├────────────────────────────────────────────────────────────────────┤
│  PrivateRoute        │  ถ้า user → แสดง child   │  /login          │
│                      │  ถ้า !user → ไป /login   │                  │
├────────────────────────────────────────────────────────────────────┤
│  AdminRoute          │  ถ้า user.role==admin →   │  / (หน้าแรก)    │
│                      │  แสดง child             │                  │
│                      │  ถ้าไม่ → ไป /          │                  │
└────────────────────────────────────────────────────────────────────┘
```

---

### 3. UI Components (Reusable)

```
┌────────────────────────────────────────────────────────────────────────┐
│  Component       │  Props                    │  ใช้ที่ไหน            │
├────────────────────────────────────────────────────────────────────────┤
│  Button          │  variant, size, asChild   │  ทั่วทั้ง app          │
│  Card            │  className                │  ทั่วทั้ง app          │
│  Input           │  type, className          │  Form ต่างๆ           │
│  Avatar          │  size                     │  NavBar, Profile      │
│  Pagination      │  currentPage, totalPages, │  DCatalogScreen      │
│                  │  onPageChange             │                       │
│  ProductCard     │  item, categories,        │  DCatalogScreen      │
│                  │  onNavigate               │                       │
│  SkeletonLoader  │  (none)                   │  AuthProvider (ตอน    │
│                  │                           │  กำลังโหลด user)     │
└────────────────────────────────────────────────────────────────────────┘
```

---

### 4. Layout Components

```
┌────────────────────────────────────────────────────────────────────┐
│  Component    │  หน้าที่                                            │
├────────────────────────────────────────────────────────────────────┤
│  NavBar       │  แถบนำทางด้านบน: logo, menu links, search,        │
│               │  cart, user menu (login/profile dropdown)          │
├────────────────────────────────────────────────────────────────────┤
│  DFooter      │  ด้านล่าง: copyright, developer info, nav links    │
├────────────────────────────────────────────────────────────────────┤
│  AdminLayout  │  Sidebar (Dashboard/Products/Orders/Customers)     │
│               │  + <Outlet /> สำหรับ content                       │
└────────────────────────────────────────────────────────────────────┘
```

---

### 5. Page Components (Screens)

```
┌───────────────────────────────────────────────────────────────────────┐
│  Page                │  Path         │  Auth Required  │  API calls  │
├───────────────────────────────────────────────────────────────────────┤
│  DHomeScreen         │  /            │  ❌             │  (none)     │
│  DCatalogScreen      │  /catalog     │  ❌             │  products,  │
│                      │               │                 │  categories │
│  DProductDetailScreen│  /product/:id │  ❌             │  product/:id│
│  DLoginScreen        │  /login       │  GuestRoute     │  login      │
│  DRegisterScreen     │  /register    │  GuestRoute     │  register   │
│  DCartCheckoutScreen │  /cart        │  PrivateRoute   │  (from ctx) │
│  DPaymentScreen      │  /payment     │  PrivateRoute   │  createOrder (POST /orders/checkout) │
│  DPaymentSuccessScreen│ /payment-success│ PrivateRoute   │  createOrder; CartContext.clearCart │
│  DTrackingScreen     │  /tracking    │  PrivateRoute   │  orders     │
│  DProfileScreen      │  /profile     │  PrivateRoute   │  users/me,  │
│                      │               │                 │  addresses  │
│  DBmiScreen          │  /bmi         │  ❌             │  (none)     │
│  DEtc[1-4]Screen     │  /etc1-4      │  ❌             │  (none)     │
│  AdminDashboard      │  /admin       │  AdminRoute     │  admin/stats│
│  AdminProducts       │  /admin/products│  AdminRoute     │  admin/products │
│  AdminOrders         │  /admin/orders │  AdminRoute    │  admin/orders│
│  AdminCustomers      │  /admin/customers│  AdminRoute     │  users      │
└───────────────────────────────────────────────────────────────────────┘
```

---

## 🔄 Data Flow ระหว่าง Components

### ตัวอย่าง: เพิ่มสินค้าลงตะกร้า

```
DCatalogScreen                              DProductDetailScreen
(รายการสินค้า)                              (หน้ารายละเอียดสินค้า)
     │                                            │
     │  user คลิกสินค้า                            │  user เลือกจำนวน → กด
     │  navigate(/product/123)                     │  "หยิบลงตะกร้า"
     │                                            │
     │                                            ▼
     │                                    useCart().addItem(product)
     │                                            │
     │                                    CartContext.addItem()
     │                                            │
     │                                    POST /api/carts
     │                                    { productId, quantity }
     │                                            │
     │                                    Backend อัปเดต Cart ใน DB
     │                                            │
     │                                    CartContext update items[]
     │                                            │
     ▼                                            ▼
NavBar                                         DCartCheckoutScreen
(Cart badge อัปเดตอัตโนมัติ)                    (items ในตะกร้าอัปเดต)
```

### ตัวอย่าง: ล็อกอิน → เปลี่ยน User State

```
DLoginScreen
     │
     │  user กรอก email + password → กด "เข้าสู่ระบบ"
     ▼
AuthContext.handleLogin(email, password)
     │
     │  1. POST /api/users/login → ได้ Cookie (JWT)
     │  2. GET /api/users/profile → ได้ user data
     │  3. setUser(userData) → state อัปเดต
     ▼
CartContext (useEffect เห็น user เปลี่ยน)
     │
     │  GET /api/carts → โหลดตะกร้าของ user คนนี้
     │  setItems(cartData)
     ▼
ทุก component ที่ใช้ useAuth() หรือ useCart()
     │
     ├── NavBar: แสดงชื่อ user, avatar, เมนู member
     ├── Route Guards: PrivateRoute อนุญาตให้เข้า /cart, /payment ฯลฯ
     └── DCartCheckoutScreen: โหลด items จากตะกร้าจริง
```

---

## 📦 Services Layer (API Calls)

```
src/services/                     เรียก API ผ่าน            backend endpoint
───────────────                   ─────────────             ──────────────
  auth.js ───── register()  ────  POST /users
              login()       ────  POST /users/login
              logout()      ────  POST /users/logout

  user.js ──── getMe()      ────  GET /users/profile
              updateMe()    ────  PUT /users/me
              getAddresses()────  GET /users/me/addresses
              createAddress()───  POST /users/me/addresses
              updateAddress()───  PUT /users/me/addresses/:id
              deleteAddress()───  DELETE /users/me/addresses/:id
              changePassword()──  PUT /users/me/password

  product.js ─ getProducts() ───  GET /products?...
              getProductById()──  GET /products/:id
              createProduct()───  POST /products
              updateProduct()───  PUT /products/:id
              deleteProduct()───  DELETE /products/:id

  category.js─ getCategories()──  GET /categories
              createCategory()──  POST /categories

  cart.js ──── getCart()     ────  GET /carts
              addCart()     ────  POST /carts
              updateCartItem()──  PUT /carts
              clearCart()   ────  DELETE /carts

  order.js ─── createOrder() ────  POST /orders/checkout
              getMyOrders() ────  GET /orders
              getOrderById()────  GET /orders/:id
              payOrder()    ────  PUT /orders/:id  (status=Paid)
              cancelOrder() ────  PUT /orders/:id  (status=Canceled)

  admin.js ─── getAdminStats()──  GET /admin/stats
              getAdminOrders()──  GET /admin/orders
              getAllUsers() ────  GET /users
              getAdminProducts()─  GET /admin/products
              deleteUser()  ────  DELETE /users/:id
              updateUser()  ────  PUT /users/:id
```

---

## 🧪 Summary: จำนวน Component

| ประเภท | จำนวน |
|--------|-------|
| Context Providers | 2 (Auth, Cart) |
| Route Guards | 3 (Guest, Private, Admin) |
| Layout Components | 3 (NavBar, Footer, AdminLayout) |
| UI Components | 7 (Button, Card, Input, Avatar, Pagination, ProductCard, Skeleton) |
| Page Screens | 18 (Home, Catalog, Product, Login, Register, Cart, Payment, PaymentSuccess, Tracking, Profile, BMI, Etc1-4, AdminDashboard, AdminProducts, AdminOrders, AdminCustomers) |
| **รวมทั้งหมด** | **33** |
