---
title: '➕ Q&A เพิ่มเติม 100 ข้อ — แยกหมวด A-P'
description: '100 คำถามเจาะลึกตั้งแต่ package.json ถึง MongoDB Transaction — มีสารบัญทุกหมวด'
---

# ➕ คำถาม-คำตอบเพิ่มเติม 100 ข้อ — Backend Group 5

> อ้างอิงจากโค้ดจริงทุกข้อ  
> **คลิกที่คำถามเพื่อไปดูคำตอบได้เลย**

---

## 📑 สารบัญ

### [หมวด A: package.json และการตั้งค่าโปรเจกต์](#หมวด-a-packagejson-และการตั้งค่าโปรเจกต์)
- [A1: `"type": "module"` คืออะไร?](#a1-type-module-ใน-packagejson-คืออะไร)
- [A2: script `"dev"` ต่างจาก `"start"` ยังไง?](#a2-script-dev-ต่างจาก-start-ยังไง)
- [A3: `"userseed"` script ทำอะไร?](#a3-userseed-script-ทำอะไร-และรันยังไง)
- [A4: package ไหนเกี่ยวกับความปลอดภัย?](#a4-package-ไหนบ้างที่เกี่ยวกับความปลอดภัยโดยตรง)
- [A5: `dotenv` ใช้ทำอะไร?](#a5-dotenv-ใช้ทำอะไร-ทำไมต้องมี)

### [หมวด B: server.js และ Middleware](#หมวด-b-serverjs-และ-middleware)
- [B6: `trust proxy` คืออะไร?](#b6-appsettrust-proxy-1-คืออะไร-ทำไมต้องตั้ง)
- [B7: ทำไม helmet ต้องวางก่อน middleware อื่น?](#b7-ทำไม-appusehelmet-ต้องวางก่อน-middleware-อื่น)
- [B8: `express.json()` จำเป็นไหม?](#b8-expressjson-จำเป็นไหม-ถ้าไม่มีจะเกิดอะไร)
- [B9: `cookieParser()` ทำงานยังไง?](#b9-cookieparser-ทำงานยังไง)
- [B10: errorHandler ทำไมต้องอยู่ล่างสุด?](#b10-errorhandler-อยู่ตรงไหนใน-serverjs-ทำไมต้องอยู่ล่างสุด)
- [B11: ทำไม `await connectDB()` รัน top-level ได้?](#b11-ทำไม-await-connectdb-ถึงอยู่นอก-function-และรัน-top-level-ได้)
- [B12: ถ้า connectDB fail server ยังเปิดได้ไหม?](#b12-ถ้า-connectdb-fail-แล้ว-server-ยังเปิดได้ไหม)

### [หมวด C: Config Files](#หมวด-c-config-files)
- [C13: ทำไม corsOptions list 3 ports?](#c13-ทำไม-corsoptions-ถึง-list-localhost-ถึง-3-port)
- [C14: `credentials: true` ทำอะไร?](#c14-credentials-true-ใน-corsoptions-ทำอะไร)
- [C15: `socketTimeoutMS` คืออะไร?](#c15-sockettimeoutms-45000-ใน-mongodbjs-คืออะไร)
- [C16: ทำไมต้องตรวจ `if (!uri)` ก่อน connect?](#c16-ทำไมต้องตรวจ-if-uri-ใน-connectdb)

### [หมวด D: Auth Middleware](#หมวด-d-auth-middleware)
- [D17: `req.cookies.accessToken` มาจากไหน?](#d17-reqcookiesaccesstoken-มาจากไหน)
- [D18: `jwt.verify()` ทำอะไรบ้าง?](#d18-jwtverify-ทำอะไรบ้าง)
- [D19: ถ้า JWT_SECRET เปลี่ยน token เก่าจะเกิดอะไร?](#d19-ถ้า-jwt_secret-เปลี่ยน-token-เก่าจะเกิดอะไร)
- [D20: `req.user?.userId` เครื่องหมาย `?.` คืออะไร?](#d20-requseruserid-เครื่องหมาย--คืออะไร)
- [D21: adminOnly เช็คอะไรจาก token?](#d21-adminonly-เช็คอะไรจาก-token)
- [D22: ถ้า role ใน token กับ database ต่างกัน?](#d22-ถ้า-role-ใน-token-เป็น-admin-แต่-database-เปลี่ยน-role-เป็น-user-ไปแล้ว-จะเกิดอะไร)

### [หมวด E: Error Middleware](#หมวด-e-error-middleware)
- [E23: error handler ต้องมีกี่ parameter?](#e23-error-handler-ใน-express-ต้องมีกี่-parameter)
- [E24: CastError คืออะไร?](#e24-casterror-คืออะไร-เกิดจากอะไร)
- [E25: code 11000 ใน MongoDB คืออะไร?](#e25-code-11000-ใน-mongodb-หมายถึงอะไร)
- [E26: ValidationError ต่างจาก 11000 ยังไง?](#e26-validationerror-ต่างจาก-11000-ยังไง)
- [E27: timestamp ใน error response ใช้ทำอะไร?](#e27-timestamp-ใน-error-response-ใช้ทำอะไร)

### [หมวด F: User Module](#หมวด-f-user-module)
- [F28: `hidePassword` ทำงานยังไง?](#f28-hidepassword-function-ทำงานยังไง-ทำไมไม่ใช้-select-password)
- [F29: ทำไม createUser ต้อง check email ซ้ำทั้งที่มี unique?](#f29-ทำไม-createuser-ต้อง-check-email-ซ้ำก่อนทั้งที่-email-มี-unique-true-อยู่แล้ว)
- [F30: ทำไม updateUser ใช้ findById แล้ว save แทน findByIdAndUpdate?](#f30-updateuser-ใช้วิธี-findById-แล้ว-save-แทน-findbyidandupdate-ทำไม)
- [F31: userLogout ทำงานยังไง?](#f31-userlogout-ทำงานยังไง-จริงๆ-แล้ว-token-ถูกลบไหม)
- [F32: ทำไม logout ไม่ใช้ isProd เหมือน login?](#f32-ทำไม-userlogout-ไม่ใช้-isprod-เหมือน-userlogin)
- [F33: ข้อดีข้อเสียของการเก็บ address ไว้ใน User?](#f33-address-ถูกเก็บใน-user-document-แทนที่จะเป็น-collection-แยก-ข้อดีข้อเสียคืออะไร)
- [F34: `foundUser.address.id(addressId)` คืออะไร?](#f34-founduseraddressidaddressid-คืออะไร)
- [F35: `foundUser.address.pull(addressId)` ทำงานยังไง?](#f35-founduseraddresspulladdressid-ทำงานยังไง)
- [F36: ทำไม isDefault ต้อง reset ทุกอันก่อน?](#f36-ทำไม-isdefault-ต้อง-reset-ทุกอันก่อนแล้วค่อย-set-อันใหม่)

### [หมวด G: Product Module](#หมวด-g-product-module)
- [G37: `$regex` และ `$options: "i"` ทำงานยังไง?](#g37-regex-และ-options-i-ใน-getproducts-ทำงานยังไง)
- [G38: `skip()` และ `limit()` ทำงานยังไง?](#g38-skip-และ-limit-ใน-mongodb-ทำงานยังไง)
- [G39: ทำไม countDocuments ต้องใช้ filter เดิม?](#g39-ทำไม-countdocumentsfilter-ต้องใช้-filter-เดียวกับ-query)
- [G40: `findOne` กับ `findById` ต่างกันยังไง?](#g40-productfindone-id-id-isactive-true-ต่างจาก-productfindbyidid-ยังไง)
- [G41: ทำไม deleteProduct ไม่ใช้ findByIdAndDelete?](#g41-ทำไม-deleteproduct-ไม่ใช้-findbyidanddelete-แต่ใช้-findById-แล้ว-save)
- [G42: ทำไม quantity ตั้ง default: 1?](#g42-quantity-ของ-product-ตั้ง-default-1-ทำไมไม่ตั้งเป็น-0)

### [หมวด H: Cart Module](#หมวด-h-cart-module)
- [H43: ทำไม TTL ตั้งบน updatedAt?](#h43-cartmodeljs-ตั้ง-ttl-บน-field-updatedat-แทน-createdat-ทำไม)
- [H44: ทำไม userId unique?](#h44-ทำไม-cart-ถึงตั้ง-unique-true-บน-userid)
- [H45: .find() กับ .findIndex() ต่างกันยังไง?](#h45-cartitemsfind-กับ-cartitemsfindindex-ต่างกันยังไง-ใช้เมื่อไร)
- [H46: `splice(itemIndex, 1)` คืออะไร?](#h46-cartitemsspliceitemindex-1-คืออะไร)
- [H47: ทำไม removeCartItem ใช้ findOneAndUpdate?](#h47-ทำไม-removecartitem-ใช้-findoneandupdate-แทนวิธีอื่น)
- [H48: `$pull` operator คืออะไร?](#h48-pull-operator-ใน-mongodb-คืออะไร)
- [H49: ทำไมต้อง replace quote ใน productId?](#h49-updatecartquantity-มีการ-replace-ใน-productid-ทำไม)
- [H50: ทำไม getCart ต้องกรอง null?](#h50-ทำไม-getcart-ต้องกรอง-null-items-ทุกครั้งที่ดึงตะกร้า)

### [หมวด I: Order Module](#หมวด-i-order-module)
- [I51: orderItemSchema เก็บยังไง?](#i51-orderitemschema-ไม่ได้สร้างเป็น-model-แยก-เก็บยังไง)
- [I52: ทำไมต้องเก็บ productname กับ price ซ้ำ?](#i52-ทำไม-orderitemschema-เก็บ-productname-และ-price-ซ้ำกับ-product)
- [I53: startSession กับ startTransaction ต่างกันยังไง?](#i53-mongoosestartsession-และ-sessionstarttransaction-ต่างกันยังไง)
- [I54: session.endSession() ต้องเรียกเสมอไหม?](#i54-sessionendsession-ต้องเรียกเสมอไหม)
- [I55: `$gte` ใน updateOrder ทำงานยังไง?](#i55--gte-itemquantity-ใน-updateorder-ทำงานยังไง)
- [I56: `$inc` operator คืออะไร?](#i56-inc-operator-คืออะไร)
- [I57: ทำไม Pending → Canceled ไม่ต้องทำอะไรกับ stock?](#i57-ทำไม-pending--canceled-ไม่ต้องทำอะไรกับ-stock)
- [I58: ทำไมต้องห้าม Paid/Canceled → Pending?](#i58-ทำไมต้องมีกฎห้าม-paidcanceled--pending)
- [I59: ทำไม getMyOrders ไม่ populate product?](#i59-ทำไม-getmyorders-ไม่-populate-product-info)
- [I60: ทำไม getAllOrders populate แค่บาง field?](#i60-ทำไม-getallorders-populate-เฉพาะ-username-email-tel-ทำไมไม่-populate-ทุก-field)

### [หมวด J: Admin Module](#หมวด-j-admin-module)
- [J61: Promise.all ถ้า query หนึ่ง fail?](#j61-promiseall-จะเกิดอะไรถ้า-query-หนึ่งใน-4-fail)
- [J62: `revenueResult[0]?.total ?? 0` ทำงานยังไง?](#j62-revenueresult0total--0-ทำงานยังไง)
- [J63: getAdminProducts กับ getProducts ต่างกันยังไง?](#j63-getadminproducts-กับ-getproducts-ปกติ-ต่างกันยังไง)
- [J64: admin routes ซ้อนกับ order routes?](#j64-admin-routes-ซ้อนกับ-order-routes-ทำไมถึงมีทั้ง-apiadminorders-และ-apiordersall)

### [หมวด K: Stock Utils](#หมวด-k-stock-utils)
- [K65: ทำไมต้องแปลงเป็น ObjectId ก่อน aggregate?](#k65-ทำไมต้อง-new-mongoosetypesobjectidproductid-ก่อน-aggregate)
- [K66: ทำไมต้องนับทั้ง Cart และ Pending Orders?](#k66-ทำไมต้องนับทั้ง-cart-และ-pending-orders-ไม่นับแค่อย่างใดอย่างหนึ่ง)
- [K67: `$unwind` ใน aggregate ทำอะไร?](#k67-unwind-ใน-aggregate-ทำอะไร)
- [K68: ถ้า getGlobalUnitsReserved throw error?](#k68-ถ้า-getglobalunitsreserved-throw-error-จะเกิดอะไรใน-controller)

### [หมวด L: Routes](#หมวด-l-routes)
- [L69: ทำไม routes/index.js ต้อง import ทุก router?](#l69-ทำไม-routesindexjs-ถึงต้อง-import-ทุก-router-มา)
- [L70: ทำไม cart routes มีทั้ง PUT / และ POST /edit?](#l70-ทำไม-cart-routes-ถึงมีทั้ง-put--และ-post-edit-ทำสิ่งเดียวกัน)
- [L71: ทำไม logout ไม่ต้องมี authUser?](#l71-ทำไม-routerpostlogout-userlogout-ไม่ต้องมี-authuser)
- [L72: ทำไม /all ต้องมาก่อน /:orderId?](#l72-ทำไม-order-route-all-ต้องมาก่อน-orderid)
- [L73: ทำไมบาง route ใช้ PATCH บางอันใช้ PUT?](#l73-ทำไมบาง-route-ใช้-patch-บางอันใช้-put)

### [หมวด M: Data Model Design](#หมวด-m-data-model-design)
- [M74: ทำไม Product มี field โภชนาการ?](#m74-ทำไม-product-ถึงมี-field-โภชนาการ-kcal-protein-carbs-fat)
- [M75: `ref: "Category"` ทำงานยังไง?](#m75-ref-category-ใน-productschema-ทำงานยังไง)
- [M76: ทำไม Cart items เก็บชื่อ/ราคา/รูปซ้ำ?](#m76-ทำไม-cart-items-เก็บทั้ง-price-name-imageurl-แทนที่จะ-populate-จาก-product-เสมอ)
- [M77: ทำไม shippingFee มีทั้ง default และ hardcode?](#m77-ทำไม-shippingfee-ใน-order-schema-มี-default-30-แต่-controller-ก็-hardcode-30-ด้วย)
- [M78: timestamps: true มีประโยชน์อะไร?](#m78--timestamps-true-ทำงานยังไง-ทำไมถึงมีประโยชน์)

### [หมวด N: คำถาม Debug และ Scenario](#หมวด-n-คำถาม-debug-และ-scenario)
- [N79: CORS error แก้ที่ไหน?](#n79-ถ้า-frontend-ส่ง-request-มาแล้วได้-cors-error-ต้องแก้ที่ไหน)
- [N80: login แล้ว token ไม่ถูกส่งไปกับ request ถัดไป?](#n80-ถ้า-login-แล้ว-token-ไม่ถูกส่งไปกับ-request-ถัดไป-ต้องเช็คอะไรบ้าง)
- [N81: debug ว่าใคร login อยู่?](#n81-ถ้าต้องการ-debug-ว่าใคร-login-อยู่-ดูได้จากไหน)
- [N82: duplicate key error แสดงอะไรให้ user?](#n82-ถ้า-mongodb-ส่ง-error-e11000-duplicate-key-ตอน-createuser-จะแสดงอะไรให้-user)
- [N83: admin cancel order ที่ Paid แล้ว stock จะเกิดอะไร?](#n83-ถ้า-admin-ต้องการ-cancel-order-ที่-paid-แล้ว-แต่สินค้าหมด-stock-ไปแล้ว-จะเกิดอะไร)
- [N84: quantity ส่งเป็น string จะเกิดอะไร?](#n84-ถ้า-user-ส่ง-quantity-เป็น-5-string-แทน-5-number-ตอน-addtocart-จะเกิดอะไร)
- [N85: ทำไม seed script รัน top-level await ได้?](#n85-ทำไม-seed-script-รัน-top-level-await-ได้โดยไม่ต้อง-wrap-ใน-async-function)

### [หมวด O: Best Practice และ Improvement](#หมวด-o-คำถาม-best-practice-และ-improvement)
- [O86: error handler ควรเพิ่มอะไร?](#o86-อะไรคือสิ่งที่ควรเพิ่มใน-error-handler-ปัจจุบัน)
- [O87: ระบบนี้ scale รองรับ traffic สูงได้ไหม?](#o87-ระบบนี้-scale-รองรับ-traffic-สูงได้ไหม)
- [O88: จะเพิ่ม refresh token ได้ยังไง?](#o88-จะเพิ่ม-refresh-token-ได้ยังไง)
- [O89: input validation ดีพอไหม?](#o89-ระบบนี้มี-input-validation-ที่ดีพอไหม)
- [O90: ถ้าอยากเพิ่ม wishlist?](#o90-ถ้าอยากเพิ่ม-feature-wishlist-จะออกแบบยังไง)

### [หมวด P: คำถามแบบ Scenario](#หมวด-p-คำถามแบบ-scenario)
- [P91: สั่งซื้อแล้ว admin ยังไม่ Paid แต่ stock หมด?](#p91-user-สั่งซื้อสินค้า-แต่ก่อนที่-admin-จะกด-paid-สินค้าหมด-stock-จะเกิดอะไร)
- [P92: 2 tab checkout พร้อมกัน?](#p92-ถ้า-user-มี-2-tab-เปิดอยู่-แล้ว-tab-แรก-checkout-สำเร็จ-tab-สองจะ-checkout-ได้ไหม)
- [P93: internet หลุดตอน transaction?](#p93-ถ้า-internet-หลุดตรงกลางระหว่าง-transaction-paid-จะเกิดอะไร)
- [P94: ส่ง addressId ที่ไม่ใช่ของตัวเอง?](#p94-user-ส่ง-addressid-ที่ไม่ใช่ของตัวเองตอน-checkout-จะเกิดอะไร)
- [P95: ลบ category ที่มีสินค้าอยู่?](#p95-ถ้า-admin-ลบ-category-แต่ยังมีสินค้าที่ใช้-category-นั้นอยู่-จะเกิดอะไร)
- [P96: JSON body ผิด format?](#p96-ถ้าส่ง-json-body-ผิด-format-เช่นขาด-closing-brace-จะเกิดอะไร)
- [P97: admin กด Paid order เดียวกัน 2 ครั้ง?](#p97-admin-กด-paid-order-เดียวกันพร้อมกัน-2-ครั้ง-จะเกิดอะไร)
- [P98: rate limit โดน trigger แล้ว response เป็นอะไร?](#p98-ถ้า-rate-limit-ถูก-trigger-แล้ว-response-เป็นอะไร)
- [P99: field tag ใน Product ใช้ทำอะไร?](#p99-field-tag-ใน-product-ใช้ทำอะไร)
- [P100: Sprint 4 ควรเพิ่มอะไร?](#p100-ถ้าโปรเจกต์นี้ต้องทำต่อเป็น-sprint-4-อยากเพิ่มอะไรอีกบ้าง)

---

## หมวด A: package.json และการตั้งค่าโปรเจกต์

---

### A1: `"type": "module"` ใน package.json คืออะไร?

A: บอก Node.js ว่าโปรเจกต์นี้ใช้ ES Module ทำให้ใช้ `import/export` แทน `require/module.exports` แบบ CommonJS เดิม ถ้าไม่ใส่จะต้องเปลี่ยน `import mongoose from "mongoose"` เป็น `const mongoose = require("mongoose")` แทน

---

### A2: script `"dev"` ต่างจาก `"start"` ยังไง?

A:
- `"start": "node src/server.js"` — รัน server ปกติ ถ้าแก้โค้ดต้อง restart เอง
- `"dev": "node --env-file=.env --watch src/server.js"` — รัน server แบบ watch mode จะ restart อัตโนมัติเมื่อแก้ไฟล์ และโหลด `.env` ผ่าน `--env-file` ใช้ตอน development เพื่อประหยัดเวลา

---

### A3: `"userseed"` script ทำอะไร และรันยังไง?

A: รันไฟล์ `seed-users-mockdata.js` เพื่อสร้างข้อมูล user ทดสอบใน database ใช้คำสั่ง `npm run userseed` ใน terminal ทำแค่ครั้งเดียวตอนตั้งค่า development environment

---

### A4: package ไหนบ้างที่เกี่ยวกับความปลอดภัยโดยตรง?

A: มี 3 package:
- `helmet` — security headers
- `express-rate-limit` — จำกัด request ต่อ IP
- `bcrypt` — เข้ารหัสรหัสผ่าน
- `jsonwebtoken` — สร้างและตรวจสอบ token

---

### A5: `dotenv` ใช้ทำอะไร ทำไมต้องมี?

A: โหลดตัวแปรจากไฟล์ `.env` เข้ามาใน `process.env` ทำให้โค้ดอ่านได้ว่า `process.env.MONGODB_URI` หรือ `process.env.JWT_SECRET` ไม่ต้อง hardcode ค่าลับในโค้ดโดยตรง และ `.env` จะถูกเพิ่มใน `.gitignore` เพื่อไม่ให้ขึ้น GitHub

---

## หมวด B: server.js และ Middleware

---

### B6: `app.set('trust proxy', 1)` คืออะไร ทำไมต้องตั้ง?

A: บอก Express ว่าให้เชื่อ header จาก proxy ตัวแรก (Vercel/Nginx) เพราะเมื่อ deploy จริง IP ที่ server เห็นจะเป็น IP ของ proxy ไม่ใช่ IP ของ user จริง ถ้าไม่ตั้ง rate limiter จะนับ IP ของ proxy แทน ทุกคนใช้ IP เดียวกันและโดน limit พร้อมกัน

---

### B7: ทำไม `app.use(helmet())` ต้องวางก่อน middleware อื่น?

A: เพราะ helmet เพิ่ม security headers ให้กับ response ทุกอัน ถ้าวางทีหลังอาจมี request ที่ผ่านไปโดยไม่มี security headers ก่อน เป็น best practice ให้ security middleware อยู่บนสุด

---

### B8: `express.json()` จำเป็นไหม ถ้าไม่มีจะเกิดอะไร?

A: จำเป็นมาก ถ้าไม่มี `req.body` จะเป็น `undefined` ทุกครั้ง เพราะ Express ไม่รู้ว่าต้องแปลง request body จาก JSON string เป็น JavaScript object ทำให้ `const { email, password } = req.body` ใช้ไม่ได้

---

### B9: `cookieParser()` ทำงานยังไง?

A: แปลง Cookie string จาก request header ให้เป็น object ที่อ่านได้ผ่าน `req.cookies` ถ้าไม่มี `req.cookies.accessToken` จะ undefined ทำให้ authUser middleware หา token ไม่เจอ

---

### B10: errorHandler อยู่ตรงไหนใน server.js ทำไมต้องอยู่ล่างสุด?

A: `app.use(errorHandler)` วางหลัง routes ทั้งหมด Express รู้ว่า middleware ที่มี 4 parameter `(err, req, res, next)` คือ error handler ถ้าวางก่อน routes จะไม่ได้รับ error จาก controller เพราะยังไม่มี error เกิดขึ้นในขณะนั้น

---

### B11: ทำไม `await connectDB()` ถึงอยู่นอก function และรัน top-level ได้?

A: เพราะ package.json ตั้ง `"type": "module"` ทำให้ใช้ Top-level await ได้ ใน CommonJS ทำไม่ได้ต้องห่อด้วย async function ก่อน ทำให้โค้ดอ่านง่ายกว่า

---

### B12: ถ้า connectDB() fail แล้ว server ยังเปิดได้ไหม?

A: ไม่ได้ เพราะใน `connectDB()` ถ้า connect ไม่สำเร็จจะ throw error แล้วเรียก `process.exit(1)` ซึ่งปิด Node.js process ทันที server จึงไม่มีทางเปิดโดยไม่มี database

---

## หมวด C: Config Files

---

### C13: ทำไม `corsOptions` ถึง list localhost ถึง 3 port?

A: เพราะนักพัฒนาในทีมอาจรัน frontend คนละ port Vite (framework ที่ใช้) default ที่ 5173 แต่ถ้า port นั้นถูกใช้อยู่แล้วจะข้ามไป 5174, 5175 การ list ทั้ง 3 ทำให้ทุกคนในทีม dev ได้โดยไม่ต้องแก้โค้ด

---

### C14: `credentials: true` ใน corsOptions ทำอะไร?

A: อนุญาตให้ browser ส่ง Cookie ข้าม origin ได้ เพราะปกติ browser จะไม่ส่ง Cookie ไปกับ cross-origin request เนื่องจากระบบนี้ใช้ Cookie เก็บ JWT token ถ้าไม่มี `credentials: true` user login แล้วก็ส่ง token ไปกับ request ถัดไปไม่ได้

---

### C15: `socketTimeoutMS: 45000` ใน mongoDB.js คืออะไร?

A: กำหนด timeout 45 วินาทีสำหรับ socket connection กับ MongoDB ถ้าไม่มีการส่งข้อมูลเกิน 45 วินาที connection จะถูกปิด และ reconnect ใหม่ ป้องกันปัญหา ECONNRESET ที่เกิดจาก connection ค้างนานเกินไป

---

### C16: ทำไมต้องตรวจ `if (!uri)` ใน connectDB?

A: ป้องกัน error ที่ไม่ชัดเจน ถ้า `MONGODB_URI` ไม่ถูกตั้งไว้ใน `.env` และเรียก `mongoose.connect(undefined)` จะได้ error message แปลกๆ แต่ถ้าเช็คก่อนจะ throw message ชัดเจนกว่า

---

## หมวด D: Auth Middleware

---

### D17: `req.cookies.accessToken` มาจากไหน?

A: มาจาก Cookie ที่ server ส่งไปตอน login ด้วย `res.cookie("accessToken", token, {...})` browser จะเก็บ Cookie นั้นไว้และส่งกลับมาอัตโนมัติทุกครั้งที่ request ไปยัง domain เดิม

---

### D18: `jwt.verify()` ทำอะไรบ้าง?

A: ทำ 3 อย่างพร้อมกัน:
1. ถอดรหัส token ให้กลับเป็น payload
2. ตรวจลายเซ็น (signature) ว่า token ถูก sign ด้วย JWT_SECRET เดิมไหม ป้องกันการปลอมแปลง
3. ตรวจวันหมดอายุ ถ้า expire แล้วจะ throw error

ถ้าผ่านทั้ง 3 ค่อย return payload

---

### D19: ถ้า JWT_SECRET เปลี่ยน token เก่าจะเกิดอะไร?

A: token ทุกอันที่ sign ด้วย secret เก่าจะ verify ไม่ผ่านทันที เหมือนเปลี่ยนกุญแจประตู บัตรผ่านเก่าทุกใบใช้ไม่ได้ user ทุกคนต้อง login ใหม่ วิธีนี้ใช้ "revoke" token ทั้งหมดได้ถ้ามี security incident

---

### D20: `req.user?.userId` เครื่องหมาย `?.` คืออะไร?

A: เป็น Optional Chaining ของ JavaScript ป้องกัน error กรณี `req.user` เป็น undefined ถ้าไม่มี `?.` แล้ว `req.user` เป็น undefined โค้ดจะ throw error แต่ถ้าใช้ `?.` จะได้ undefined แทนการ crash

---

### D21: adminOnly เช็คอะไรจาก token?

A: เช็ค `req.user?.role !== "admin"` โดย role มาจาก JWT payload ที่ถอดรหัสแล้วใน authUser ตอน login จะ sign ทั้ง userId และ role เข้าไปใน token ด้วย ทำให้ทุก request ที่มี token รู้ได้ว่าเป็น role อะไรโดยไม่ต้องไปดึงจาก database

---

### D22: ถ้า role ใน token เป็น "admin" แต่ database เปลี่ยน role เป็น "user" ไปแล้ว จะเกิดอะไร?

A: token เก่ายังใช้ได้จนกว่าจะหมดอายุ (1 ชั่วโมง) เพราะ adminOnly เช็คจาก token ไม่ได้ดึงจาก database ทุกครั้ง นี่คือ tradeoff ของ JWT — ถ้าต้องการ revoke ทันที ต้องใช้ blacklist หรือดึง role จาก database ทุก request แต่จะช้ากว่า

---

## หมวด E: Error Middleware

---

### E23: error handler ใน Express ต้องมีกี่ parameter?

A: ต้องมีพอดี 4 parameter คือ `(err, req, res, next)` Express ใช้จำนวน parameter แยกแยะว่าเป็น error handler หรือ middleware ปกติ ถ้าเขียน 3 parameter จะไม่ถูกเรียกเมื่อเกิด error

---

### E24: CastError คืออะไร เกิดจากอะไร?

A: เกิดเมื่อส่ง ID ที่ไม่ใช่ format MongoDB ObjectId มาใน URL เช่น `/api/products/abc123` แต่ ObjectId ต้องเป็น 24-char hex Mongoose พยายาม cast "abc123" เป็น ObjectId ไม่ได้จึง throw CastError error handler จะแปลงเป็น 400 พร้อม message ชัดเจน

---

### E25: code 11000 ใน MongoDB หมายถึงอะไร?

A: Duplicate Key Error เกิดเมื่อพยายามบันทึกข้อมูลที่ field ที่กำหนด `unique: true` มีค่าซ้ำกับที่มีอยู่แล้ว เช่น สมัครด้วย email ที่มีอยู่ในระบบแล้ว error handler จะดึงชื่อ field ที่ซ้ำออกมาบอกให้ชัดเจน

---

### E26: ValidationError ต่างจาก 11000 ยังไง?

A:
- `ValidationError` — ข้อมูลไม่ผ่าน validation rule ที่กำหนดใน Schema เช่น missing required field, ค่าไม่อยู่ใน enum เกิดก่อนที่จะพยายามบันทึกลง database
- `11000` — ผ่าน validation แต่พอบันทึกจริงชนกับ unique constraint เกิดหลังจาก MongoDB รับ query ไปแล้ว

---

### E27: `timestamp` ใน error response ใช้ทำอะไร?

A: บันทึกเวลาที่เกิด error ในรูปแบบ ISO 8601 ช่วย debug โดยสามารถ compare กับ server log ได้ว่า error ตอนไหน และช่วยให้ frontend แสดง "เกิดข้อผิดพลาดเมื่อ xx:xx น." ให้ user ได้

---

## หมวด F: User Module

---

### F28: `hidePassword` function ทำงานยังไง ทำไมไม่ใช้ `.select("-password")`?

A: `hidePassword` รับ data แล้วแปลงเป็น plain object ด้วย `.toObject()` แล้ว `delete userObj.password` ก่อน return ทำงานได้กับทั้ง single object และ array

ใช้แทน `.select("-password")` เพราะตอนที่เรียกใช้บางกรณีข้อมูลถูก fetch มาแล้ว ไม่ได้อยู่ในขั้นตอน query อีกต่อไป จึง manipulate หลัง query แทน

---

### F29: ทำไม `createUser` ต้อง check email ซ้ำก่อนทั้งที่ email มี `unique: true` อยู่แล้ว?

A: ถ้าไม่เช็คก่อน MongoDB จะ throw error 11000 ซึ่ง error handler จัดการได้ แต่ message ไม่ friendly พอ การเช็คก่อนทำให้คืน message ที่ชัดเจนกว่าว่า "Email is already registered!" แทนที่จะเป็น "Key email already exists" จาก error handler

---

### F30: `updateUser` ใช้วิธี findById แล้ว save แทน findByIdAndUpdate ทำไม?

A: เพราะการใช้ `.save()` จะ trigger pre-save hook ที่ hash password อัตโนมัติ ถ้าใช้ `findByIdAndUpdate()` จะ bypass hook ทำให้ password ถูกบันทึกเป็น plain text แทน

---

### F31: `userLogout` ทำงานยังไง จริงๆ แล้ว token ถูกลบไหม?

A: ไม่ได้ลบ token จริง แค่ `clearCookie` ซึ่งส่งคำสั่งให้ browser ลบ Cookie ออก token ใน server ยังมีอยู่แต่ browser ไม่ส่งมาอีกแล้ว ถ้า user เก็บ token ไว้ที่อื่นก็ยังใช้ได้จนหมดอายุ 1 ชั่วโมง ข้อจำกัดนี้เป็น tradeoff ของ stateless JWT

---

### F32: ทำไม `userLogout` ไม่ใช้ `isProd` เหมือน `userLogin`?

A: เป็น inconsistency ในโค้ด logout ตั้งค่า `secure: true` ตลอดเวลาแม้ในโหมด development แต่ login ตั้งตามค่า `isProd` ในทางปฏิบัติถ้าทดสอบ logout บน localhost HTTP อาจมีปัญหา cookie ไม่ถูกลบเพราะ `secure: true` ต้องการ HTTPS

---

### F33: address ถูกเก็บใน User document แทนที่จะเป็น Collection แยก ข้อดีข้อเสียคืออะไร?

A:
- **ข้อดี**: ดึง user ครั้งเดียวได้ที่อยู่ทั้งหมดเลย ไม่ต้อง JOIN หรือ populate เพิ่ม
- **ข้อเสีย**: ถ้า user มีที่อยู่เป็นร้อยอัน document จะใหญ่มาก MongoDB มีขนาด document สูงสุด 16MB เหมาะกับกรณีที่ที่อยู่ต่อ user ไม่มาก

---

### F34: `foundUser.address.id(addressId)` คืออะไร?

A: Mongoose มี method `.id()` สำหรับ subdocument array ที่ค้นหา subdocument ตาม `_id` ที่ MongoDB สร้างให้อัตโนมัติ เหมือน `array.find(item => item._id == addressId)` แต่สั้นกว่าและ handle type conversion ให้ด้วย

---

### F35: `foundUser.address.pull(addressId)` ทำงานยังไง?

A: Mongoose method สำหรับลบ subdocument ออกจาก array โดยอ้างอิง `_id` เปรียบกับ `array.filter` แต่ทำงานใน Mongoose document ที่ยังไม่ได้ save ต้องเรียก `foundUser.save()` ตามมาด้วยถึงจะบันทึกการเปลี่ยนแปลง

---

### F36: ทำไม `isDefault` ต้อง reset ทุกอันก่อนแล้วค่อย set อันใหม่?

A: เพื่อให้มีที่อยู่ default ได้แค่อันเดียวเสมอ ถ้าไม่ reset ก่อน user จะมีที่อยู่ default หลายอัน พอ checkout ระบบหา default ด้วย `.find(addr => addr.isDefault)` ที่จะได้แค่อันแรก ทำให้ที่อยู่อื่นที่ตั้ง default ไว้ไม่ได้ถูกใช้

---

## หมวด G: Product Module

---

### G37: `$regex` และ `$options: "i"` ใน getProducts ทำงานยังไง?

A: ค้นหาสินค้าแบบ partial match โดย `$regex: productname` คือ pattern ที่ match, `$options: "i"` คือ case-insensitive เช่น ค้น "ข้าว" จะได้ "ข้าวผัด", "ข้าวมันไก่", "ข้าวต้ม" ทั้งหมด และ "ข้าว" กับ "ข้าว" match กันแม้ต่าง case

---

### G38: `skip()` และ `limit()` ใน MongoDB ทำงานยังไง?

A:
- `skip(n)` — ข้าม n document แรก
- `limit(n)` — เอาแค่ n document

ตัวอย่าง page 3 limit 8: `skip(16).limit(8)` → ข้าม 16 ชิ้นแรก แล้วเอา 8 ชิ้นถัดไป คือสินค้าชิ้นที่ 17-24

---

### G39: ทำไม `countDocuments(filter)` ต้องใช้ filter เดิมกับ query?

A: เพื่อนับจำนวน document ที่ตรงกับเงื่อนไขเดียวกันกับที่แสดงผล ถ้านับทั้งหมดโดยไม่ filter จะได้ totalPages ที่ผิด เช่น ค้นหา "ข้าว" มี 10 ชิ้น แต่สินค้าทั้งหมดมี 100 ชิ้น ถ้าไม่ filter จะได้ totalPages = 13 ทั้งที่จริงๆ มีแค่ 2 หน้า

---

### G40: `Product.findOne({ _id: id, isActive: true })` ต่างจาก `Product.findById(id)` ยังไง?

A: `findById(id)` หาแค่ตาม ID ไม่สนใจ isActive จะเจอสินค้าที่ถูก soft delete ด้วย แต่ `findOne({ _id: id, isActive: true })` เพิ่มเงื่อนไขว่าต้อง active ด้วย ลูกค้าจะไม่เห็นสินค้าที่ถูกซ่อนไว้

---

### G41: ทำไม `deleteProduct` ไม่ใช้ `findByIdAndDelete()` แต่ใช้ findById แล้ว save?

A: เพราะไม่ได้ลบจริง แค่เปลี่ยน `isActive: false` แล้ว save ถ้าใช้ `findByIdAndDelete()` จะลบ document ออกจาก database จริงๆ ซึ่งไม่ใช่ soft delete

---

### G42: quantity ของ Product ตั้ง `default: 1` ทำไมไม่ตั้งเป็น 0?

A: เป็น assumption ว่าถ้า admin เพิ่มสินค้าโดยไม่ระบุจำนวน น่าจะมีอย่างน้อย 1 ชิ้น อย่างไรก็ตามนี่อาจเป็น design choice ที่ควรพิจารณา เพราะ 0 อาจสื่อความหมายได้ชัดกว่าว่ายังไม่ได้ระบุ stock

---

## หมวด H: Cart Module

---

### H43: cart.model.js ตั้ง TTL บน field `updatedAt` แทน `createdAt` ทำไม?

A: เพราะต้องการ expire หลังจาก "ไม่มีการใช้งาน" 1 วัน ไม่ใช่หลังจาก "สร้าง" 1 วัน ทุกครั้งที่มีการ save cart MongoDB อัปเดต `updatedAt` อัตโนมัติ ทำให้ timer reset ใหม่ ถ้าใช้ `createdAt` ตะกร้าที่ active อยู่จะโดนลบหลังครบ 1 วันนับจากสร้าง

---

### H44: ทำไม Cart ถึงตั้ง `unique: true` บน userId?

A: บังคับให้ user 1 คนมีตะกร้าได้แค่ 1 ใบ ถ้าไม่มี user คนเดียวอาจมีหลายตะกร้า และระบบต้องหาตะกร้า "ปัจจุบัน" ไม่ถูก unique index ใน MongoDB จะ throw error 11000 ถ้าพยายามสร้างตะกร้าที่สองสำหรับ user เดิม

---

### H45: `cart.items.find()` กับ `cart.items.findIndex()` ต่างกันยังไง ใช้เมื่อไร?

A:
- `.find()` — คืน element ที่เจอ (ใช้เมื่อต้องการ object เพื่อแก้ไข)
- `.findIndex()` — คืน index ของ element (ใช้เมื่อต้องการ splice หรือตรวจสอบว่าเจอหรือเปล่า โดยเช็ค -1)

ใน addToCart ใช้ `.find()` เพื่อแก้ quantity ตรง ใน updateCartQuantity ใช้ `.findIndex()` เพื่อเช็คว่ามีสินค้านั้นไหมและ splice ได้

---

### H46: `cart.items.splice(itemIndex, 1)` คืออะไร?

A: ลบ element ออกจาก array ที่ index ที่ระบุ โดย parameter แรกคือ index ที่เริ่มลบ parameter ที่สองคือจำนวนที่จะลบ `splice(itemIndex, 1)` จึงลบ 1 element ที่ตำแหน่ง itemIndex ใช้ตอนที่ quantity ลดเหลือ 0 เพื่อเอาสินค้านั้นออกจากตะกร้า

---

### H47: ทำไม `removeCartItem` ใช้ `findOneAndUpdate` แทนวิธีอื่น?

A: `findOneAndUpdate` กับ `$pull` ทำทุกอย่างใน query เดียวของ MongoDB (atomic operation) แทนที่จะ find → แก้ → save ซึ่งใช้ 2-3 roundtrip ไปยัง database เร็วกว่าและปลอดภัยกว่าในกรณี concurrent requests

---

### H48: `$pull` operator ใน MongoDB คืออะไร?

A: ลบ element ออกจาก array ใน document ที่ตรงกับเงื่อนไข `{ $pull: { items: { productId: ObjectId } } }` คือ "ลบ element ใน items array ที่มี productId ตรงกัน" ทำโดยตรงใน database ไม่ต้องดึงข้อมูลมาแก้ใน JavaScript ก่อน

---

### H49: `updateCartQuantity` มีการ `replace(/['"]+/g, "").trim()` บน productId ทำไม?

A: ป้องกัน bug กรณี frontend ส่ง productId มาพร้อม quote เช่น `'"507f..."'` แทนที่จะเป็น `'507f...'` regex นี้ strip quote ออก แล้ว trim space ป้องกัน error ที่ mongodb validate ไม่ผ่าน

---

### H50: ทำไม `getCart` ต้องกรอง null items ทุกครั้งที่ดึงตะกร้า?

A: เมื่อ admin soft delete สินค้า ตะกร้าของ user ที่มีสินค้านั้นจะยังเก็บ productId อยู่ แต่เมื่อ `.populate("items.productId")` Mongoose จะ return `null` สำหรับสินค้าที่ไม่เจอ ถ้าไม่ filter null ออก frontend จะเจอ item ที่มีแต่ null ทำให้ render crash

---

## หมวด I: Order Module

---

### I51: `orderItemSchema` ไม่ได้สร้างเป็น Model แยก เก็บยังไง?

A: เป็น subdocument schema ที่ฝังอยู่ใน Order document เลย MongoDB เก็บ items ทั้งหมดเป็น array อยู่ภายใน document ของ Order เดียว ไม่มี OrderItem collection แยก ข้อดีคือดึง Order ครั้งเดียวได้ items ทั้งหมดเลย

---

### I52: ทำไม `orderItemSchema` เก็บ `productname` และ `price` ซ้ำกับ Product?

A: เก็บ snapshot ณ เวลาสั่งซื้อ Product สามารถเปลี่ยนชื่อหรือราคาได้ในภายหลัง ถ้าไม่เก็บไว้และ populate จาก Product เสมอ ออเดอร์เก่าจะแสดงราคาใหม่ซึ่งไม่ถูกต้อง เป็น design ที่แลกพื้นที่ database กับความถูกต้องของประวัติ

---

### I53: `mongoose.startSession()` และ `session.startTransaction()` ต่างกันยังไง?

A:
- `startSession()` — สร้าง session ซึ่งเป็น "ช่องทาง" สำหรับ transaction
- `startTransaction()` — เริ่ม transaction จริงภายใน session

ต้องทำทั้งสองขั้นเพราะ session คือ connection context และ transaction คือ atomic operation unit ที่อยู่ภายใน session นั้น

---

### I54: `session.endSession()` ต้องเรียกเสมอไหม?

A: ใช่ ต้องเรียกหลัง commit หรือ abort เสมอเพื่อคืน resource กลับให้ connection pool ถ้าไม่เรียก session จะค้างอยู่จนกว่าจะ timeout ซึ่งอาจทำให้ connection pool หมดและ request ใหม่รอไม่ได้ connection

---

### I55: `{ $gte: item.quantity }` ใน updateOrder ทำงานยังไง?

A: `$gte` (greater than or equal) ใส่ใน query condition ของ `findOneAndUpdate` ทำให้ MongoDB เช็คและตัด stock เป็น **atomic operation เดียว** `Product.findOneAndUpdate({ _id: id, quantity: { $gte: needed } }, { $inc: { quantity: -needed } })` แปลว่า "หา product ที่มี quantity ≥ needed แล้วลดลง" ถ้าหาไม่เจอ (stock ไม่พอ) จะ return null ป้องกัน race condition

---

### I56: `$inc` operator คืออะไร?

A: เพิ่มหรือลดค่า numeric field ใน MongoDB โดยตรง `{ $inc: { quantity: -3 } }` คือลด quantity ลง 3 `{ $inc: { quantity: 3 } }` คือเพิ่มขึ้น 3 atomic operation ป้องกัน race condition ที่เกิดจากการ read → calculate → write แบบแยกขั้น

---

### I57: ทำไม Pending → Canceled ไม่ต้องทำอะไรกับ stock?

A: เพราะ stock จริงยังไม่ถูกตัดออก (ตัดแค่ตอน Paid) สิ่งที่เกิดคือ Order นั้นเปลี่ยนเป็น Canceled และ `getGlobalUnitsReserved` นับเฉพาะ Pending orders ดังนั้นพอ status เปลี่ยนจาก Pending เป็น Canceled stock ที่ "ถูกกั้นไว้" ก็ถูกปลดล็อกอัตโนมัติโดยไม่ต้องทำอะไรเพิ่ม

---

### I58: ทำไมต้องมีกฎห้าม Paid/Canceled → Pending?

A: Paid → Pending แล้วตัดสินใจไม่ Paid อีก stock ที่ตัดไปแล้วจะไม่ถูกคืน (เพราะคืนเฉพาะตอน Canceled จาก Paid) ทำให้ stock หายถาวร Canceled → Pending จะทำให้ order ที่ยกเลิกแล้วกลับมา "จอง" stock ใหม่โดยไม่มีสิทธิ์

---

### I59: `getMyOrders` ไม่ populate product info ทำไม?

A: ไม่จำเป็น เพราะ orderItem เก็บ `productname` และ `price` ไว้แล้วเป็น snapshot ไม่ต้อง join กับ Product collection ทำให้ query เร็วกว่า และข้อมูลที่แสดงก็ถูกต้องตามที่สั่งซื้อจริง

---

### I60: `getAllOrders` populate เฉพาะ `"username email tel"` ทำไมไม่ populate ทุก field?

A: Projection ใน populate กำหนดว่าจะเอา field ไหนบ้าง เพื่อลดขนาดข้อมูลที่ส่งกลับ admin ต้องการแค่ชื่อ/email/เบอร์เพื่อติดต่อลูกค้า ไม่ต้องการ password, address, หรือข้อมูลอื่นที่ไม่จำเป็น

---

## หมวด J: Admin Module

---

### J61: `Promise.all` จะเกิดอะไรถ้า query หนึ่งใน 4 fail?

A: `Promise.all` จะ reject ทันทีเมื่อ promise ใดใด reject (fail-fast) แม้ query อื่นยังทำงานอยู่ error จะถูกส่งไปที่ `catch` และ `next(error)` เรียก errorHandler ผลจาก query ที่สำเร็จไปแล้วจะถูกทิ้ง

---

### J62: `revenueResult[0]?.total ?? 0` ทำงานยังไง?

A: aggregate คืน array ถ้าไม่มี Paid order จะได้ `[]` ว่าง `revenueResult[0]` จะเป็น undefined แล้ว `?.total` จะเป็น undefined ด้วย `?? 0` (nullish coalescing) จะใช้ 0 แทนเมื่อ value เป็น null หรือ undefined สรุปคือ "ถ้าหารายได้ไม่ได้ ให้เป็น 0"

---

### J63: getAdminProducts กับ getProducts (ปกติ) ต่างกันยังไง?

A:
- `getProducts` → filter `{ isActive: true }` + pagination + search/sort — สำหรับลูกค้า
- `getAdminProducts` → `Product.find({})` ไม่กรอง isActive ได้ทุกชิ้นรวมที่ซ่อนอยู่ — สำหรับ admin จัดการ

---

### J64: admin routes ซ้อนกับ order routes ทำไมถึงมีทั้ง `/api/admin/orders` และ `/api/orders/all`?

A: เป็น redundancy ในโปรเจกต์ ทั้งสองทำสิ่งเดียวกันเกือบหมด ต่างแค่ `/orders/all` check 404 ถ้าไม่มีออเดอร์ แต่ `/admin/orders` ไม่เช็ค ในโปรเจกต์จริงควร refactor ให้เหลือ endpoint เดียว

---

## หมวด K: Stock Utils

---

### K65: ทำไมต้อง `new mongoose.Types.ObjectId(productId)` ก่อน aggregate?

A: aggregate pipeline ของ MongoDB เปรียบค่าแบบ strict type matching ถ้าส่ง productId เป็น string ธรรมดาจะไม่ match กับ ObjectId ที่เก็บใน database ต้องแปลงเป็น ObjectId ก่อนถึงจะ match ได้

---

### K66: ทำไมต้องนับทั้ง Cart และ Pending Orders ไม่นับแค่อย่างใดอย่างหนึ่ง?

A: เพราะทั้งสองสถานะ "ล็อก" stock ไว้:
- Cart — user ยังไม่ checkout แต่ตั้งใจจะซื้อ
- Pending Order — checkout แล้วแต่ยังไม่ชำระ stock จริงยังไม่ถูกตัด

ถ้านับแค่ Cart คนที่ checkout แล้วรอชำระก็จะไม่ถูกนับ คนอื่นอาจหยิบสินค้าเดิมไปได้

---

### K67: `$unwind` ใน aggregate ทำอะไร?

A: แตก document ที่มี array ออกเป็นหลาย document แทน เช่น Cart ที่มี items 3 อัน หลัง `$unwind: "$items"` จะกลายเป็น 3 document แต่ละอันมีแค่ 1 item ทำให้ `$match` และ `$group` ขั้นถัดไปทำงานกับแต่ละ item ได้

---

### K68: ถ้า getGlobalUnitsReserved throw error จะเกิดอะไรใน controller?

A: function re-throw error ด้วย `throw error` ใน catch block controller ที่เรียก getGlobalUnitsReserved อยู่ใน try-catch เช่นกัน error จะถูกจับและส่งต่อด้วย `next(error)` ไปที่ errorHandler ซึ่งจะ return 500 Internal Server Error

---

## หมวด L: Routes

---

### L69: ทำไม routes/index.js ถึงต้อง import ทุก router มา?

A: เป็น Single Entry Point pattern รวม router ทั้งหมดไว้ที่เดียว ทำให้ server.js แค่ import router เดียวแล้ว use กับ `/api` แทนที่จะ import 6 router แยกกัน ง่ายต่อการจัดการเมื่อเพิ่ม router ใหม่

---

### L70: ทำไม cart routes ถึงมีทั้ง `PUT /` และ `POST /edit` ทำสิ่งเดียวกัน?

A: เพื่อ support frontend ที่ต่างกัน บาง HTTP client ใช้ PUT ได้ บางอันใช้ POST เท่านั้น (เช่น HTML form) การมีทั้งสองช่วยให้ frontend มีทางเลือก เป็น backward compatibility design

---

### L71: ทำไม `router.post("/logout", userLogout)` ไม่ต้องมี `authUser`?

A: เพราะ logout ควรทำได้เสมอ แม้ token หมดอายุแล้ว ถ้าต้องมี valid token ถึงจะ logout ได้ คนที่ token หมดอายุจะ logout ไม่ได้ ซึ่งไม่สมเหตุสมผล แค่ต้องการลบ Cookie ซึ่งไม่ต้องยืนยัน identity

---

### L72: ทำไม order route `/all` ต้องมาก่อน `/:orderId`?

A: เหตุผลเดียวกับ `/me` ก่อน `/:id` ใน user routes ถ้า `/:orderId` อยู่ก่อน Express จะมอง `/all` เป็น orderId = "all" แล้วพยายามหา order ที่มี id = "all" ซึ่งเป็น invalid ObjectId และ throw CastError

---

### L73: ทำไมบาง route ใช้ PATCH บางอันใช้ PUT?

A:
- **PATCH** — แก้ไขบางส่วน (partial update) เช่น `/quantity/:productId` แค่เปลี่ยน quantity อย่างเดียว
- **PUT** — แทนที่ทั้งหมด (full update) เช่น `/` ส่ง cart ใหม่ทั้งชุด

ในโปรเจกต์นี้การใช้ไม่ strict 100% แต่พยายามสื่อความหมายตาม HTTP convention

---

## หมวด M: Data Model Design

---

### M74: ทำไม Product ถึงมี field โภชนาการ (kcal, protein, carbs, fat)?

A: โปรเจกต์นี้น่าจะเป็นร้านขายอาหารหรือสินค้าเพื่อสุขภาพ field เหล่านี้ไม่ required ดังนั้นสินค้าที่ไม่เกี่ยวข้องก็ไม่ต้องใส่ เป็น schema ที่ flexible

---

### M75: `ref: "Category"` ใน productSchema ทำงานยังไง?

A: บอก Mongoose ว่า field `categoryId` อ้างอิงไปที่ Collection "Category" ทำให้ใช้ `.populate("categoryId")` ได้ Mongoose จะไป query Category collection ด้วย ObjectId นั้นแล้วเอาข้อมูล category มาใส่แทน

---

### M76: ทำไม Cart items เก็บทั้ง `price`, `name`, `imageUrl` แทนที่จะ populate จาก Product เสมอ?

A: เก็บไว้เพื่อ performance และ availability สินค้าอาจถูก soft delete หลังจากใส่ตะกร้า ถ้า populate เสมอจะได้ null แต่ถ้าเก็บ snapshot ไว้ ตะกร้ายังแสดงรูปและราคาถูกต้องได้แม้สินค้าถูกซ่อนแล้ว

---

### M77: ทำไม shippingFee ใน Order schema มี `default: 30` แต่ controller ก็ hardcode 30 ด้วย?

A: Redundancy ที่ไม่จำเป็น ในโค้ด `createOrder` hardcode `const shippingFee = 30` ทำให้ค่า default ใน schema ไม่ถูกใช้ที่นี่ schema default จะทำงานแค่ถ้าสร้าง Order โดยไม่ระบุ shippingFee เลย ควรเลือกแค่วิธีเดียว

---

### M78: `{ timestamps: true }` ทำงานยังไง ทำไมถึงมีประโยชน์?

A: Mongoose เพิ่ม `createdAt` และ `updatedAt` อัตโนมัติ `createdAt` ไม่เคยเปลี่ยน บันทึกเวลาสร้าง `updatedAt` อัปเดตทุกครั้งที่ save ใช้สำหรับ sort ออเดอร์ล่าสุด และ TTL index ของ Cart

---

## หมวด N: คำถาม Debug และ Scenario

---

### N79: ถ้า frontend ส่ง request มาแล้วได้ CORS error ต้องแก้ที่ไหน?

A: แก้ที่ `src/config/cors.config.js` เพิ่ม origin ของ frontend เข้าไปใน array เช่น ถ้า frontend รันที่ port 3001 ต้องเพิ่ม `"http://localhost:3001"` เข้าไป แล้ว restart server

---

### N80: ถ้า login แล้ว token ไม่ถูกส่งไปกับ request ถัดไป ต้องเช็คอะไรบ้าง?

A: เช็ค 3 จุด:
1. `credentials: true` ใน corsOptions มีหรือเปล่า
2. frontend ส่ง request แบบ `credentials: "include"` หรือเปล่า
3. Cookie มี `sameSite: "none"` และ `secure: true` ตอน production หรือเปล่า

ถ้าขาดข้อใดข้อหนึ่ง browser จะไม่ส่ง Cookie ไปกับ cross-origin request

---

### N81: ถ้าต้องการ debug ว่าใคร login อยู่ ดูได้จากไหน?

A: ดูจาก `req.user` ที่ authUser middleware ฝังไว้ มี `userId` และ `role` สามารถ `console.log(req.user)` ใน controller ก่อน logic จริงได้ หรือเรียก `GET /api/users/profile` ที่จะดึงข้อมูลจาก userId ใน token

---

### N82: ถ้า MongoDB ส่ง error `E11000 duplicate key` ตอน createUser จะแสดงอะไรให้ user?

A: errorHandler จับ error ที่ `err.code === 11000` แล้ว:
1. ดึง field ที่ซ้ำด้วย `Object.keys(err.keyValue)[0]` → ได้ "email"
2. return `{ message: "Key email already exists" }` พร้อม status 400

แต่ใน createUser มีเช็ค email ก่อนด้วย ดังนั้น error 11000 จะโดน intercept ก่อนถึง Mongoose ในกรณีปกติ

---

### N83: ถ้า admin ต้องการ cancel order ที่ Paid แล้ว แต่สินค้าหมด stock ไปแล้ว จะเกิดอะไร?

A: Paid → Canceled จะคืน stock กลับด้วย `$inc: { quantity: +item.quantity }` เสมอ ไม่เช็คว่าตอนนี้ stock เป็นเท่าไร เพราะเป็นการคืนสิ่งที่เคยตัดไป stock อาจกลายเป็น 5 จาก 2 ได้ ถือว่าถูกต้อง

---

### N84: ถ้า user ส่ง quantity เป็น "5" (string) แทน 5 (number) ตอน addToCart จะเกิดอะไร?

A: `!Number.isInteger(quantity)` จะเป็น true เพราะ `Number.isInteger("5")` คือ false (string ไม่ใช่ integer) → return 400 "Quantity must be a positive integer" การตรวจ type อย่างเข้มงวดป้องกัน bug ที่อาจเกิดจาก type coercion

---

### N85: ทำไม seed script รัน top-level await ได้โดยไม่ต้อง wrap ใน async function?

A: เพราะ `"type": "module"` ใน package.json ทำให้ทุกไฟล์เป็น ES Module ซึ่ง support top-level await ได้ใน Node.js 14.8+ ขึ้นไป โค้ด seed ใช้ await ตรงๆ เช่น `await mongoose.connect(uri)` โดยไม่ต้องห่อ

---

## หมวด O: คำถาม Best Practice และ Improvement

---

### O86: อะไรคือสิ่งที่ควรเพิ่มใน error handler ปัจจุบัน?

A: ควรเพิ่ม:
1. **JWT error** — จัดการ `JsonWebTokenError` และ `TokenExpiredError` แยกกัน แทนที่จะปล่อยให้ authUser จัดการเอง
2. **Logging** — ส่ง error ไปยัง service อย่าง Sentry หรือเขียน log file
3. **Hide detail in production** — ซ่อน stack trace ใน production เพื่อไม่ให้แฮกเกอร์เห็นโครงสร้างโค้ด

---

### O87: ระบบนี้ scale รองรับ traffic สูงได้ไหม?

A: ปัจจุบันมีข้อจำกัด:
- Transaction ต้องการ MongoDB Replica Set (ไม่ทำงานกับ standalone)
- ถ้า deploy หลาย server instance rate limiter นับแยกกันต่อ instance ต้องใช้ Redis แทน
- JWT stateless ช่วย scale ได้ดี ไม่ต้อง share session ระหว่าง instance

---

### O88: จะเพิ่ม refresh token ได้ยังไง?

A: ต้องเพิ่ม:
1. ตอน login สร้าง 2 token: accessToken (1 ชั่วโมง) และ refreshToken (7 วัน)
2. เก็บ refreshToken ใน database (เพื่อ revoke ได้)
3. สร้าง endpoint `POST /api/users/refresh` ที่รับ refreshToken แล้วออก accessToken ใหม่
4. Frontend เรียก refresh เมื่อได้ 401

---

### O89: ระบบนี้มี input validation ที่ดีพอไหม?

A: ทำได้พื้นฐาน แต่ยังขาด:
- ตรวจ format email ว่าถูกต้องไหม (มี @ หรือเปล่า)
- ตรวจ password ต้องมีความยาวขั้นต่ำ (schema กำหนด minlength: 8 แต่ controller ไม่ได้ตรวจก่อน)
- ตรวจ phone number format
- ป้องกัน NoSQL Injection (เช่นส่ง `{ "$gt": "" }` เป็น email)

---

### O90: ถ้าอยากเพิ่ม feature "wishlist" จะออกแบบยังไง?

A: เพิ่ม wishlist field ใน User model เป็น array ของ productId เหมือน Cart แต่ง่ายกว่า ไม่ต้องมี quantity หรือ price หรือสร้าง Wishlist collection แยกถ้าต้องการเก็บข้อมูลเพิ่มเติมเช่น dateAdded หรือ note

---

## หมวด P: คำถามแบบ Scenario

---

### P91: user สั่งซื้อสินค้า แต่ก่อนที่ admin จะกด Paid สินค้าหมด stock จะเกิดอะไร?

A: ตอน checkout (createOrder) เช็ค real available stock ผ่านแล้ว แต่ระหว่าง Pending อยู่ admin อาจตัด stock ลงโดยตรง (updateProduct) พอ admin กด Paid ที่ order นี้ `findOneAndUpdate` จะหาสินค้าที่ `quantity >= needed` ไม่เจอ → transaction abort → return 400 "Inventory deduction failed"

---

### P92: ถ้า user มี 2 tab เปิดอยู่ แล้ว tab แรก checkout สำเร็จ tab สองจะ checkout ได้ไหม?

A: ขึ้นอยู่กับ stock แต่ tab สองจะ checkout ไม่ได้เพราะตะกร้าถูกล้างหลัง checkout แรก เมื่อ tab สองส่ง request มา cart ว่างแล้ว → return 400 "Cart is empty" เว้นแต่ tab สองจะส่ง request ในมิลลิวินาทีเดียวกันกับที่กำลัง clear cart อยู่ ซึ่งน่าจะไม่เกิด

---

### P93: ถ้า internet หลุดตรงกลางระหว่าง transaction Paid จะเกิดอะไร?

A: MongoDB session จะ timeout และ transaction จะ abort อัตโนมัติ stock จะกลับสู่สถานะก่อน transaction Order status ยังเป็น Pending ไม่เปลี่ยนเป็น Paid เพราะ `order.save({ session })` ถูก rollback ด้วย admin ต้องกด Paid ใหม่

---

### P94: user ส่ง addressId ที่ไม่ใช่ของตัวเองตอน checkout จะเกิดอะไร?

A: `userProfile.address.id(addressId)` จะ return null เพราะมองหา addressId ใน addresses ของ user คนนั้นเท่านั้น ไม่ได้ query ข้าม user → return 404 "Address not found" ระบบป้องกัน user ใช้ที่อยู่คนอื่นได้โดยธรรมชาติ

---

### P95: ถ้า admin ลบ category แต่ยังมีสินค้าที่ใช้ category นั้นอยู่ จะเกิดอะไร?

A: category ถูกลบได้ปกติ MongoDB ไม่มี foreign key constraint แบบ SQL ที่จะ block การลบ สินค้าที่มี `categoryId` ชี้ไปที่ category ที่ถูกลบจะยัง exist แต่ถ้า populate categoryId จะได้ null นี่คือ data integrity issue ที่ควรจัดการโดยเพิ่ม check ก่อน deleteCategory

---

### P96: ถ้าส่ง JSON body ผิด format เช่นขาด closing brace จะเกิดอะไร?

A: `express.json()` จะ parse ไม่ได้และ throw SyntaxError → errorHandler รับ error นี้ แต่โค้ดปัจจุบันไม่ได้ handle SyntaxError โดยเฉพาะ จะ fall through ไปที่ default case และ return 500 Internal Server Error ที่ถูกต้องควร handle เป็น 400 Bad Request

---

### P97: admin กด Paid order เดียวกันพร้อมกัน 2 ครั้ง จะเกิดอะไร?

A: Transaction ป้องกัน partial update แต่ถ้า 2 request มาพร้อมกัน MongoDB จะ lock document request แรกสำเร็จ request ที่สองจะพบว่า `previousStatus` เป็น Paid และ `status === previousStatus` ดังนั้นจะ skip stock deduction และ save order ที่ Paid อยู่แล้ว (ไม่มีการเปลี่ยนแปลงซ้ำ)

---

### P98: ถ้า rate limit ถูก trigger แล้ว response เป็นอะไร?

A: express-rate-limit จะ return status **429 Too Many Requests** อัตโนมัติพร้อม header `Retry-After` บอกว่าต้องรออีกกี่วินาที เพราะตั้ง `standardHeaders: true` จะมี `RateLimit-*` headers บอกข้อมูลเพิ่มเติม

---

### P99: field `tag` ใน Product ใช้ทำอะไร?

A: ใช้สำหรับติด label พิเศษให้สินค้า เช่น "bestseller", "new", "sale" เป็น String ไม่ใช่ array ดังนั้นสินค้าหนึ่งชิ้นมีได้แค่ 1 tag ถ้าอยากให้มีหลาย tag ควรเปลี่ยนเป็น `[String]`

---

### P100: ถ้าโปรเจกต์นี้ต้องทำต่อเป็น Sprint 4 อยากเพิ่มอะไรอีกบ้าง?

A: สิ่งที่ควรเพิ่ม:
1. **แก้ security bugs** — เพิ่ม auth ให้ category routes, เพิ่ม adminOnly ให้ updateOrder, เพิ่ม ownership check ใน getOrder
2. **Refresh Token** — ไม่ต้อง login ใหม่ทุกชั่วโมง
3. **Image Upload** — ปัจจุบัน imageUrl เป็นแค่ string ควรมี endpoint อัปโหลดรูปจริง
4. **Payment Integration** — เชื่อมต่อ payment gateway จริง เช่น Omise หรือ PromptPay
5. **Email Notification** — ส่ง email เมื่อสถานะออเดอร์เปลี่ยน
6. **Search Optimization** — เพิ่ม index บน productname สำหรับ text search
7. **Unit Tests** — เขียน test ครอบคลุม critical path เช่น checkout และ stock logic

---

*ครบ 100 ข้อแล้ว! ถ้าอยากให้ขยายหรือเพิ่มข้อไหน บอกได้เลย*
