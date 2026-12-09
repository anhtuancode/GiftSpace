# 🎁 GiftSpace — Nền tảng Thương mại Điện tử Digital Assets & Dịch vụ Thiết lập

- ✍️ **Tác giả:** Nguyễn Anh Tuấn
- 🌐 **Kiến trúc:** Full-stack Monorepo (`backend/` NestJS 12 + Prisma 6 + MySQL & `frontend/` Next.js 16 + React 19 + Tailwind CSS v4)
- 📬 **Liên hệ:** anhtuancode@gmail.com

---

## 🚀 Giới thiệu

**GiftSpace** là nền tảng thương mại điện tử chuyên biệt về tài nguyên số (Web Templates, Mobile UI Kits, SaaS Kits, E-commerce & Portfolio Templates) kết hợp **dịch vụ thiết lập & bàn giao cá nhân hóa**. Khách hàng có thể xem trước giao diện trực tiếp (Web Demo & Mobile Live Demo Simulator), đặt mua, thanh toán tự động qua **PayOS / VietQR**, theo dõi tiến độ 4 bước theo thời gian thực và nhận link sản phẩm hoàn thiện từ Admin.

---

## 🧩 Chức năng chính của hệ thống

### 1. Storefront & Trải nghiệm Sản phẩm (`frontend/`)
- **Trang chủ Storefront (`/`):** Tìm kiếm theo từ khóa, lọc theo 7 danh mục (`All`, `Web Design`, `Mobile Apps`, `E-commerce`, `SaaS`, `Portfolio`, `Branding`), phân trang (`page` / `limit`), và nút **Lưu yêu thích** (trái tim) trên từng sản phẩm.
- **Trang Chi tiết Sản phẩm (`/assets/[slug]`):** Hiển thị mô tả chi tiết, Tech Stack, điểm hiệu năng Mobile, tốc độ tương tác, lượt xem/hoàn tất, nút mở Demo và đặt mua ngay.
- **Mobile Live Demo Simulator (`MobileDemoModal`):** Xem trước giao diện sản phẩm trong khung giả lập thiết bị (iPhone 15 Pro, Pixel 8 Pro, iPad Mini).
- **Nhận diện thương hiệu đồng bộ:** Bộ logo vector SVG (`giftspace-logo.svg`, `favicon.svg`), hỗ trợ Light/Dark Mode.

### 2. Đặt hàng, Mã giảm giá & Thanh toán PayOS (`/checkout`, `/order-tracking/[orderCode]`)
- **Kiểm tra & áp dụng Coupon (`POST /api/v1/coupons/validate`):** Hiển thị mức giảm giá thực tế (`PERCENTAGE` hoặc `FIXED`) trước khi đặt hàng; tăng `usedCount` nguyên tử trong `prisma.$transaction`.
- **Thanh toán tự động PayOS (`@payos/node` v2):**
  - Quy đổi tỷ giá **USD → VNĐ** động từ cấu hình `SystemSetting` (fallback `USD_TO_VND_RATE`).
  - Tạo link thanh toán động qua `payos.paymentRequests.create()` và render QR VietQR siêu nét (`qrDataUrl`) kèm nút mở trang thanh toán PayOS dự phòng (`checkoutUrl`), và fallback an toàn sang `img.vietqr.io` nếu cổng PayOS tạm gián đoạn.
  - **Đồng bộ thanh toán kép:** Vừa hỗ trợ Webhook `POST /api/v1/payment/webhook/payos` (xác thực chữ ký HMAC-SHA256, chống trùng lặp idempotency, kiểm tra đủ tiền), vừa chủ động kiểm tra trạng thái PayOS qua polling `GET /api/v1/payment/status/:orderCode` mỗi 2.5s.
- **Theo dõi tiến độ đơn hàng (`/order-tracking/[orderCode]`):** Hiển thị tiến trình 4 bước (`Khởi tạo đơn` → `Đã xác nhận` → `Đang thiết lập` → `Hoàn tất & Bàn giao`), ghi chú Admin và nút truy cập link bàn giao `resultUrl`.

### 3. Tài khoản, Xác thực & Hồ sơ người dùng (`/profile`)
- **Xác thực đa phương thức & Bảo mật:**
  - Đăng ký / Đăng nhập Email + Bcrypt, JWT Access Token (15 phút) & Refresh Token Rotation (7 ngày, băm lưu DB), thu hồi phiên khi đăng xuất.
  - Đăng nhập **Google OAuth 2.0** và **GitHub OAuth** bảo mật qua cơ chế **one-time `authCode`** (hết hạn 60s) đổi token qua `POST /api/v1/auth/oauth/exchange` và lưu vào HTTP-only Cookie.
  - Tự động điều hướng về `/admin` nếu tài khoản đăng nhập có quyền `ADMIN`.
  - Luồng **Quên mật khẩu & Đặt lại mật khẩu** (`POST /api/v1/auth/forgot-password`, `POST /api/v1/auth/reset-password`, `/reset-password`).
  - Phân quyền RBAC (`USER` / `ADMIN`) bằng `RolesGuard`; tách biệt `UpdateProfileDto` khỏi `UpdateUserDto` để chống leo thang đặc quyền.
- **Trang Hồ sơ (`/profile`):** Xem thống kê cá nhân (`purchasedCount`, `viewedCount`, `savedCount`), lịch sử đơn hàng kèm trạng thái & nút theo dõi/thanh toán, tab **Bộ sưu tập đã lưu**, lịch sử xem gần đây và Modal **Chỉnh sửa hồ sơ**.

### 4. Hệ thống Quản trị Admin (`/admin`)
- **Tổng quan Analytics (`/admin`):** Thống kê doanh thu thực tế từ đơn `COMPLETED`, tỷ lệ hoàn tất, tăng trưởng theo kỳ (`today` / `7d` / `30d`), Top sản phẩm bán chạy và giao dịch gần đây.
- **Quản lý Sản phẩm (`/admin/assets`):** CRUD sản phẩm, bật/tắt hiển thị, xem trước Mobile Preview.
- **Quản lý Đơn hàng (`/admin/orders`):** Lọc trạng thái, cập nhật tiến độ, nhập `resultUrl` bàn giao, duyệt thanh toán thủ công dự phòng (`POST /api/v1/payment/approve/:orderCode`).
- **Quản lý Mã giảm giá (`/admin/coupons`):** CRUD Coupon, bật/tắt trạng thái, giới hạn lượt dùng & hạn sử dụng.
- **Quản lý Người dùng (`/admin/users`):** Xem danh sách, phân quyền, chỉnh sửa/xóa tài khoản.
- **Cài đặt Hệ thống (`/admin/settings`):** Lưu cấu hình thương hiệu, SĐT Zalo hỗ trợ, Email, tài khoản ngân hàng VietQR và tỷ giá USD/VND vào bảng `SystemSetting` trong MySQL.

---

## ⚙️ Kiến trúc & Công nghệ

| Thành phần | Công nghệ | Vai trò |
| :--- | :--- | :--- |
| **Backend** | NestJS 12 (TypeScript), Passport.js, `@payos/node`, `qrcode`, `class-validator` | REST API (`/api/v1`), Guards, Interceptors, Filters |
| **Database & ORM** | **MySQL 8** + Prisma ORM 6 | 7 bảng: `User`, `Asset`, `Coupon`, `Order`, `SavedAsset`, `AssetView`, `SystemSetting` |
| **Frontend** | Next.js 16 (App Router), React 19, Tailwind CSS v4, Zustand | Storefront, Checkout, Profile, Admin Portal (Sidebar & Dock) |
| **Testing** | Jest (ESM) | Unit Test cho `AuthService`, `OrderService`, `PaymentService`, `AppController` |
| **Triển khai** | Aiven MySQL + Render (Backend) + Vercel (Frontend) | Production Cloud |

---

## 💻 Hướng dẫn chạy trên máy Local

### 1. Yêu cầu môi trường
- **Node.js** >= 20.x LTS
- **MySQL** >= 8.0 (cài trực tiếp hoặc chạy qua Docker)

### 2. Khởi chạy Backend (`backend/`)
```bash
cd backend
npm install
```

Tạo file `backend/.env` (tham khảo `backend/.env.example`):
```env
NODE_ENV=development
PORT=8000
API_PREFIX=api/v1
CLIENT_URL=http://localhost:3000
FRONTEND_URL=http://localhost:3000

DATABASE_URL="mysql://root:password@localhost:3307/giftspace_db"

JWT_ACCESS_SECRET="GiftSpace_Access_Secret_2026"
JWT_ACCESS_EXPIRES_IN="900"
JWT_REFRESH_SECRET="GiftSpace_Refresh_Secret_2026"
JWT_REFRESH_EXPIRES_IN="604800"

PAYOS_CLIENT_ID=""
PAYOS_API_KEY=""
PAYOS_CHECKSUM_KEY=""
USD_TO_VND_RATE=25000
```

Đồng bộ bảng, nạp dữ liệu mẫu (5 sản phẩm + 1 mã `CREATOR10` + tài khoản Admin) và chạy server:
```bash
npx prisma db push
npx prisma generate
npx ts-node prisma/seed.ts
npm run start:dev
```

Chạy kiểm thử Unit Test & Build Backend:
```bash
npm test
npm run build
```

### 3. Khởi chạy Frontend (`frontend/`)
```bash
cd frontend
npm install
```

Tạo file `frontend/.env.local`:
```env
NEXT_PUBLIC_BACKEND_API_URL=http://localhost:8000/api/v1
BACKEND_API_URL=http://localhost:8000/api/v1
```

Chạy Frontend:
```bash
npm run dev
# Hoặc kiểm tra production build:
npm run build
```
