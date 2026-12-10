# 🎁 GiftSpace — Nền tảng Thương mại Điện tử Digital Assets & Dịch vụ Thiết lập

- 🌐 **Truy cập trực tiếp:** [https://giftspace.vercel.app/](https://giftspace.vercel.app/)
- ✍️ **Tác giả:** Nguyễn Anh Tuấn
- 📬 **Liên hệ:** anhtuancode@gmail.com

---

## 🚀 Giới thiệu

**GiftSpace** là nền tảng thương mại điện tử chuyên về tài nguyên số (Web Templates, Mobile UI Kits, SaaS Kits, E-commerce & Portfolio Templates) kết hợp **dịch vụ thiết lập & bàn giao cá nhân hóa**. Khách hàng có thể xem trước giao diện trực tiếp (Web Demo & Mobile Live Demo Simulator), đặt mua, thanh toán tự động qua **PayOS / VietQR**, theo dõi tiến độ 4 bước theo thời gian thực và nhận link sản phẩm hoàn thiện từ Admin.

---

## 🧩 Chức năng chính

### 1. Storefront & Trải nghiệm Sản phẩm
- **Trang chủ Storefront (`/`):** Tìm kiếm theo từ khóa, lọc theo 7 danh mục (`All`, `Web Design`, `Mobile Apps`, `E-commerce`, `SaaS`, `Portfolio`, `Branding`), phân trang và lưu sản phẩm yêu thích.
- **Trang Chi tiết Sản phẩm (`/assets/[slug]`):** Hiển thị mô tả chi tiết, Tech Stack, điểm hiệu năng Mobile, tốc độ tương tác, lượt xem/hoàn tất, nút mở Demo và đặt mua ngay.
- **Mobile Live Demo Simulator:** Xem trước giao diện sản phẩm trực tiếp trong khung giả lập thiết bị (iPhone 15 Pro, Pixel 8 Pro, iPad Mini).
- **Giao diện Light / Dark Mode:** Hỗ trợ chuyển đổi mượt mà giữa chế độ sáng và tối trên toàn bộ ứng dụng.

### 2. Đặt hàng, Mã giảm giá & Thanh toán PayOS
- **Mã giảm giá (`/checkout`):** Kiểm tra và áp dụng Coupon (`PERCENTAGE` hoặc `FIXED`) trực tiếp trước khi thanh toán.
- **Thanh toán tự động PayOS / VietQR:** Tạo mã QR VietQR hiển thị trong modal thanh toán kèm nút mở cổng thanh toán PayOS dự phòng; đồng bộ trạng thái thanh toán tự động qua Webhook và polling theo thời gian thực.
- **Theo dõi tiến độ đơn hàng (`/order-tracking/[orderCode]`):** Hiển thị tiến trình 4 bước (`Khởi tạo đơn` → `Đã xác nhận` → `Đang thiết lập` → `Hoàn tất & Bàn giao`), ghi chú từ Admin và link nhận sản phẩm hoàn thiện.

### 3. Tài khoản, Xác thực & Hồ sơ người dùng
- **Xác thực đa phương thức:** Đăng ký / Đăng nhập bằng Email, **Google OAuth 2.0** và **GitHub OAuth**; hỗ trợ luồng Quên & Đặt lại mật khẩu (`/reset-password`), phân quyền RBAC (`USER` / `ADMIN`).
- **Trang Hồ sơ cá nhân (`/profile`):** Xem thống kê cá nhân, lịch sử đơn hàng kèm trạng thái, danh sách sản phẩm đã lưu, lịch sử xem gần đây và chỉnh sửa thông tin tài khoản.

### 4. Hệ thống Quản trị Admin (`/admin`)
- **Tổng quan Analytics (`/admin`):** Thống kê doanh thu từ đơn `COMPLETED`, tỷ lệ hoàn tất, tăng trưởng theo kỳ (`Hôm nay` / `7 ngày qua` / `Tháng này`), Top sản phẩm bán chạy và giao dịch gần đây.
- **Quản lý Sản phẩm (`/admin/assets`):** Thêm, sửa, xóa sản phẩm, bật/tắt hiển thị và xem trước Mobile Preview.
- **Quản lý Đơn hàng (`/admin/orders`):** Lọc trạng thái, cập nhật tiến độ xử lý, gắn link bàn giao sản phẩm và duyệt thanh toán thủ công dự phòng.
- **Quản lý Mã giảm giá (`/admin/coupons`):** Tạo, chỉnh sửa, bật/tắt Coupon, giới hạn lượt dùng và thời hạn.
- **Quản lý Người dùng (`/admin/users`):** Xem danh sách, phân quyền và quản lý tài khoản.
- **Cài đặt Hệ thống (`/admin/settings`):** Cấu hình thông tin thương hiệu, kênh hỗ trợ, tài khoản nhận VietQR và tỷ giá quy đổi.

---

## ⚙️ Kiến trúc & Công nghệ

| Thành phần | Công nghệ | Vai trò |
| :--- | :--- | :--- |
| **Backend** | NestJS 12 (TypeScript), Passport.js, `@payos/node`, `qrcode` | REST API (`/api/v1`), xác thực & thanh toán |
| **Database & ORM** | MySQL 8 + Prisma ORM 6 | Lưu trữ người dùng, sản phẩm, đơn hàng, coupon & cấu hình |
| **Frontend** | Next.js 16 (App Router), React 19, Tailwind CSS v4, Zustand | Storefront, Checkout, Profile & Admin Portal |
| **Triển khai** | Aiven MySQL + Render (Backend) + Vercel (Frontend) | Production Cloud |
