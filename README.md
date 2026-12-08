# 🎁 GiftSpace — Nền tảng Thương mại Điện tử Digital Assets & Dịch vụ Thiết lập

- ✍️ **Tác giả:** Nguyễn Anh Tuấn
- 🛠️ **Dự án:** GiftSpace Full-Stack (NestJS 12 + Prisma 6 + MySQL & Next.js 16 + React 19 + Tailwind CSS v4)
- 📬 **Liên hệ:** anhtuancode@gmail.com

---

## 🚀 Giới thiệu

**GiftSpace** là nền tảng thương mại điện tử chuyên biệt về tài nguyên số (Web Templates, Mobile UI Kits, SaaS/E-commerce Kits) kết hợp dịch vụ thiết lập & bàn giao cá nhân hóa.

Hệ thống gồm hai phần chính trong cùng repository:
- **`backend/`**: REST API xây dựng bằng **NestJS 12**, **Prisma ORM 6** và cơ sở dữ liệu **MySQL**, kiến trúc module hóa, chuẩn hóa phản hồi toàn cục và kiểm tra dữ liệu chặt chẽ với `class-validator`.
- **`frontend/`**: Ứng dụng web xây dựng bằng **Next.js 16 (App Router)**, **React 19**, **Tailwind CSS v4**, **Zustand** và Server Actions, tích hợp Storefront, Mobile Live Demo Simulator, Checkout VietQR, Order Tracking và Admin Portal.

---

## 🧩 Tính năng chính

- ✅ **Xác thực & Bảo mật phiên nâng cao:** Đăng ký/đăng nhập Email-Password (Bcrypt), JWT Access Token (15 phút) & Refresh Token Rotation (7 ngày, hash lưu DB), thu hồi phiên khi đăng xuất, luồng Quên & Đặt lại mật khẩu (`/auth/forgot-password`, `/auth/reset-password`).
- ✅ **Đăng nhập OAuth an toàn (Google & GitHub):** Sử dụng cơ chế one-time `authCode` (hiệu lực 60 giây, dùng 1 lần) đổi lấy token qua `POST /api/v1/auth/oauth/exchange` và lưu vào HTTP-only Cookie.
- ✅ **Phân quyền RBAC (`USER` / `ADMIN`):** Bảo vệ route quản trị bằng `@Roles(Role.ADMIN)` & `RolesGuard`, tách biệt `UpdateProfileDto` khỏi `UpdateUserDto` để chống leo thang đặc quyền.
- ✅ **Quản lý Sản phẩm & Trải nghiệm Live Demo:** Tìm kiếm, lọc danh mục, Web Demo, Mobile Live Demo giả lập khung thiết bị (iPhone 15 Pro, Pixel 8 Pro, iPad Mini), lưu bộ sưu tập & lịch sử xem gần đây.
- ✅ **Đặt hàng, Mã giảm giá & Thanh toán VietQR:** Quy đổi tỷ giá USD → VNĐ tự động từ cấu hình hệ thống (`SystemSetting`), sinh mã VietQR, polling trạng thái theo thời gian thực và trang theo dõi tiến độ 4 bước (`/order-tracking/[orderCode]`).
- ✅ **Quản trị Admin toàn diện (`/admin`):** Dashboard Analytics, CRUD Sản phẩm (`/admin/assets`), Quản lý Đơn hàng & Duyệt thanh toán (`/admin/orders`), Quản lý Mã giảm giá (`/admin/coupons`), Quản lý Người dùng (`/admin/users`), và Cài đặt hệ thống lưu DB (`/admin/settings`).

---

## ⚙️ Kiến trúc hệ thống

| Thành phần | Công nghệ | Vai trò |
| :--- | :--- | :--- |
| **Backend Framework** | NestJS 12 (TypeScript) | Kiến trúc Module hóa, Guards, Interceptors, Exception Filters |
| **Frontend Framework** | Next.js 16, React 19, Tailwind CSS v4 | Storefront, Checkout, Profile & Admin Portal |
| **ORM & Data Layer** | Prisma ORM 6 | Quản lý 7 bảng dữ liệu quan hệ (`User`, `Asset`, `Coupon`, `Order`, `SavedAsset`, `AssetView`, `SystemSetting`) |
| **Database** | **MySQL 8** | Lưu trữ dữ liệu người dùng, sản phẩm, đơn hàng, coupon và cấu hình hệ thống |
| **Auth & Security** | Passport.js (JWT, Google, GitHub), Bcrypt | Xác thực đa phương thức, Token Rotation, HTTP-only Cookie |
| **Testing** | Jest | Unit Test cho `AuthService`, `OrderService`, `PaymentService` |

---

## 🛠️ Yêu cầu môi trường (Prerequisites)

- **Node.js:** >= 20.x LTS
- **MySQL:** >= 8.0 (cài trực tiếp hoặc chạy qua Docker)
- **npm:** đi kèm Node.js

---

## 💻 Hướng dẫn cài đặt & khởi chạy

### 1. Cài đặt và chạy Backend (`backend/`)

```bash
cd backend
npm install
```

Tạo file `backend/.env` (tham khảo `backend/.env.example`):

```env
PORT=8000
NODE_ENV=development
API_PREFIX=api/v1
CLIENT_URL=http://localhost:3000
FRONTEND_URL=http://localhost:3000

# Chuỗi kết nối MySQL thực tế
DATABASE_URL="mysql://root:your_password@localhost:3306/giftspace_db"

# JWT Secrets
JWT_ACCESS_SECRET="GiftSpace_Access_Secret_2026_!@#"
JWT_ACCESS_EXPIRES_IN="900"
JWT_REFRESH_SECRET="GiftSpace_Refresh_Secret_2026_$%^"
JWT_REFRESH_EXPIRES_IN="604800"

# Tỷ giá mặc định quy đổi USD -> VNĐ cho VietQR (có thể chỉnh trong /admin/settings)
USD_TO_VND_RATE=25000
```

Áp dụng migration vào MySQL, sinh Prisma Client và chạy server:

```bash
npx prisma migrate deploy
npx prisma generate
npx ts-node prisma/seed.ts
npm run start:dev
```

Chạy kiểm thử Unit Test & Build Backend:

```bash
npm test
npm run build
```

### 2. Cài đặt và chạy Frontend (`frontend/`)

```bash
cd frontend
npm install
```

Tạo file `frontend/.env.local` (hoặc `.env`):

```env
NEXT_PUBLIC_BACKEND_API_URL=http://localhost:8000/api/v1
BACKEND_API_URL=http://localhost:8000/api/v1
```

Khởi chạy Frontend:

```bash
npm run dev
# Hoặc kiểm tra production build:
npm run build
```
