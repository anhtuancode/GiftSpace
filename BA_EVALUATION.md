   # Tài liệu Phân tích Nghiệp vụ (BA) & Đánh giá Sản phẩm — GiftSpace

   - **Dự án:** GiftSpace (Nền tảng Thương mại Điện tử Digital Assets, Web Templates & Dịch vụ Thiết lập Cá nhân hóa)
   - **Phạm vi phân tích:** Toàn bộ mã nguồn `backend/` (NestJS + Prisma + MySQL) và `frontend/` (Next.js 16 + React 19 + Tailwind CSS v4)
   - **Ngày đánh giá:** 07/12/2026

   ---

   ## 1. Tổng quan Sản phẩm & Kiến trúc Hệ thống

   ### 1.1. Định vị sản phẩm
   **GiftSpace** là nền tảng bán tài nguyên số (Web Templates, Mobile UI Kits, SaaS Kits, E-commerce/Portfolio Templates) kết hợp mô hình **dịch vụ thiết lập & bàn giao tùy biến (Concierge Setup)**. Thay vì chỉ bán file zip tự tải về, khách hàng chọn mẫu, xem demo trực tiếp (Web & Mobile simulator), đặt đơn, thanh toán qua VietQR và được Admin trực tiếp hỗ trợ cấu hình qua Zalo trước khi bàn giao `resultUrl` hoàn thiện.

   ### 1.2. Kiến trúc kỹ thuật & Mô hình dữ liệu
   - **Backend (`backend/`):** NestJS 12, TypeScript, Prisma ORM 6, MySQL, Passport.js (JWT + Google OAuth + GitHub OAuth), `class-validator`. API có tiền tố `/api/v1`, chuẩn hóa response qua `TransformInterceptor` và exception qua `AllExceptionsFilter`.
   - **Frontend (`frontend/`):** Next.js 16 (App Router), React 19, Tailwind CSS v4, Zustand (quản lý modal/toast state), Server Actions gọi sang Backend bằng JWT lưu trong Cookie (`access_token`).
   - **Cơ sở dữ liệu (`backend/prisma/schema.prisma`):** Gồm 6 bảng cốt lõi:
   1. `User` (tài khoản khách hàng & admin, hỗ trợ `EMAIL`, `GOOGLE`, `GITHUB`).
   2. `Asset` (sản phẩm mẫu, giá gốc/giá bán, URL demo web/mobile, điểm hiệu năng, lượt xem, lượt mua).
   3. `Coupon` (mã giảm giá theo `%` hoặc số tiền cố định, giới hạn lượt dùng, ngày hết hạn).
   4. `Order` (đơn hàng 1-1 với `Asset`, lưu thông tin liên hệ Zalo, số tiền, trạng thái 5 bước `NEW_REQUEST` → `CONTACTED` → `IN_PROGRESS` → `COMPLETED` / `CANCELLED`, `resultUrl`, `adminNote`).
   5. `SavedAsset` (bộ sưu tập yêu thích của người dùng).
   6. `AssetView` (lịch sử xem sản phẩm gần đây của người dùng).

   ---

   ## 2. Đánh giá Chi tiết các Chức năng Hiện tại

   | Phân hệ | Chức năng đã có | Mức độ hoàn thiện | Ghi chú thực tế từ mã nguồn |
   | :--- | :--- | :---: | :--- |
   | **Xác thực & Phân quyền** | Đăng ký, Đăng nhập Email/Password, JWT Access + Refresh Token Rotation, Google & GitHub OAuth, RBAC (`USER` / `ADMIN`) | **80%** | Token rotation hoạt động tốt; tuy nhiên `ForgotPasswordView` mới dừng ở UI tĩnh và OAuth callback truyền token qua URL query. |
   | **Storefront & Live Demo** | Danh sách template, tìm kiếm theo từ khóa, lọc theo 7 danh mục, Web Demo (mở tab mới), Mobile Live Demo (giả lập iPhone 15 Pro, Pixel 8 Pro, iPad Mini) | **75%** | Trải nghiệm Mobile Simulator ấn tượng; nhưng chưa có trang chi tiết sản phẩm (`/assets/[slug]`) và chưa có UI phân trang. |
   | **Đặt hàng & Thanh toán** | Form Checkout, áp dụng Coupon, tạo đơn hàng (`GH-XXXX`), sinh mã VietQR (`img.vietqr.io`), polling trạng thái đơn mỗi 2.5s, trang Hoàn tất & Theo dõi đơn (`order-tracking/[orderCode]`) | **55%** | Bị lỗi phân quyền chặn `USER` tạo đơn; sai lệch đơn vị tiền tệ USD vs VND trên mã VietQR; thanh toán phụ thuộc Admin duyệt tay. |
   | **Hồ sơ người dùng (`/profile`)** | Xem thông tin cá nhân, 3 thẻ thống kê (đã mua, đã xem, đã lưu), danh sách mẫu đã mua (`COMPLETED`), lịch sử xem 30 ngày gần nhất | **65%** | Các nút "Chỉnh sửa hồ sơ", "Cài đặt" chưa gắn chức năng; API `GET /assets/saved` bị lỗi route shadowing nên không lấy được danh sách đã lưu. |
   | **Quản trị Admin (`/admin`)** | Dashboard Analytics (`today`/`7d`/`30d`), CRUD Assets (ẩn/hiện, sửa, xóa, xem trước mobile), Quản lý Đơn hàng & Duyệt thanh toán nhanh, Quản lý Users, Cài đặt hệ thống | **75%** | Giao diện Admin hiện đại (Sidebar + Admin Dock); nhưng trang Cài đặt là form tĩnh, thiếu màn hình quản lý Coupon, một số chỉ số Analytics đang tính ước lượng/hardcode. |

   ---

   ## 3. Điểm mạnh (Strengths)

   1. **Kiến trúc Backend chuẩn mực, dễ mở rộng:**
      - NestJS chia module rõ ràng (`auth`, `users`, `assets`, `orders`, `payment`, `analytics`), tách biệt `core/` (Prisma, Filters, Interceptors) và `common/` (Guards, Decorators, Utils).
      - Toàn bộ API đầu ra được bọc đồng nhất qua `TransformInterceptor` và `AllExceptionsFilter`, giúp Frontend dễ xử lý lỗi và dữ liệu.
   2. **Cơ chế bảo mật phiên đăng nhập tốt:**
      - Mật khẩu được băm bằng `bcrypt`; Refresh Token được băm lưu trong DB và xoay vòng (Token Rotation) khi gọi `/auth/refresh`, đồng thời hỗ trợ thu hồi khi `/auth/logout`.
      - Hỗ trợ đăng nhập đa phương thức (Email, Google, GitHub OAuth).
   3. **Mô hình nghiệp vụ tinh gọn, sát thực tế vận hành:**
      - Thiết kế 6 bảng DB tối giản, bỏ qua sự phức tạp của giỏ hàng nhiều món để tập trung vào luồng đặt dịch vụ thiết kế/template 1-1.
      - Quy trình 4 bước minh bạch trên trang `/order-tracking/[orderCode]` giúp khách hàng theo dõi tiến độ từ lúc thanh toán đến khi nhận link sản phẩm (`resultUrl`).
   4. **Điểm nhấn UX/UI rõ rệt:**
      - **Mobile Live Demo Modal** cho phép xem trước sản phẩm trên khung thiết bị (iPhone 15 Pro, Pixel 8 Pro, iPad Mini) kèm thông số hiệu năng (`mobilePerfScore`, `interactiveSpeed`).
      - Hệ thống giao diện hỗ trợ Dark Mode, Toast notification, Confirm Modal chuyên nghiệp và **Admin Dock / Sidebar** linh hoạt.

   ---

   ## 4. Điểm yếu & Lỗ hổng Cần Khắc phục (Weaknesses & Gaps)

   ### 4.1. Lỗ hổng Nghiêm trọng (Blockers & Security Issues)
   1. **Người dùng thường không thể đặt hàng (`POST /orders`):**
      - Trong `backend/src/modules/orders/orders.controller.ts`, endpoint `@Post()` đang gắn `@Roles(Role.ADMIN)`. Do đó mọi khách hàng (`USER`) khi bấm đặt hàng tại trang `/checkout` đều bị chặn với lỗi `403 Forbidden`.
   2. **Lỗ hổng Leo thang Đặc quyền (Privilege Escalation) tại `PATCH /users/me`:**
      - `UsersController.updateMe` dùng chung `UpdateUserDto` (vốn có trường `role?: Role`) và gọi thẳng `userService.update(userId, dto)`. Người dùng bất kỳ có thể gửi `{ "role": "ADMIN" }` lên `PATCH /users/me` để tự nâng quyền thành Quản trị viên.
   3. **Lỗi định tuyến (Route Shadowing) ở `AssetsController`:**
      - `@Get(':idOrSlug')` được khai báo trước `@Get('saved')`. Khi gọi `GET /api/v1/assets/saved`, NestJS/Express khớp vào `:idOrSlug` với giá trị `"saved"` và trả về `404 NotFoundException`.
   4. **Sai lệch tiền tệ nghiêm trọng khi tạo mã VietQR:**
      - Giá sản phẩm và `Order.totalAmount` lưu theo USD (ví dụ `$49.00`), nhưng `PaymentService.generateVietQRForOrder` truyền nguyên giá trị `49` vào URL `img.vietqr.io` (vốn mặc định hiểu là VND). Người dùng quét QR sẽ chuyển `49 VNĐ` thay vì giá trị quy đổi VNĐ thực tế.
   5. **Rò rỉ Token trên URL & Sai Role khi đăng nhập OAuth:**
      - `AuthController` redirect về `${frontendUrl}/auth/callback?accessToken=...&refreshToken=...`, khiến token nhạy cảm có thể bị lưu lại trong lịch sử trình duyệt và server access logs.
      - `AuthService.loginWithOAuth` hardcode `role: "USER"` thay vì lấy `user.role` từ database.

   ### 4.2. Hạn chế về Nghiệp vụ & Thanh toán
   6. **Thanh toán thực tế là thủ công nhưng UI mô tả tự động:**
      - Dù `backend/package.json` đã cài `@payos/node` và `vietqr`, `PaymentService` hiện chỉ ghép URL ảnh tĩnh `img.vietqr.io` với thông tin ngân hàng hardcode (`MB`, `0987654321`, `NGUYEN TUAN`) và chờ Admin bấm nút duyệt tay (`POST /payment/approve/:orderCode`).
      - Trên trang `/checkout`, các lựa chọn thanh toán phụ (`card`, `crypto`) chỉ là giao diện tĩnh, khi submit vẫn luôn gửi `paymentMethod: "VIETQR"`.
   7. **Xử lý Coupon thiếu chặt chẽ & thiếu UI quản trị:**
      - Trong `OrderService.create`, nếu khách nhập mã giảm giá sai, hết hạn hoặc hết lượt, hệ thống **im lặng bỏ qua** và vẫn tạo đơn với nguyên giá thay vì báo lỗi cho khách biết.
      - `coupon.usedCount` được tăng trước khi chạy `$transaction` tạo đơn; nếu tạo đơn lỗi, lượt dùng mã vẫn bị trừ.
      - Chưa có trang Admin quản lý Coupon (tạo/sửa/vô hiệu hóa mã).
   8. **Số liệu `AnalyticsService` & `ordersCount` chưa chính xác:**
      - Top Templates trong `AnalyticsService` đang hardcode mức tăng trưởng giả (`+${Math.min(25, sales * 2)}%`) và tính doanh thu bằng `ordersCount * price` (không trừ giảm giá, không loại trừ đơn bị hủy).
      - `completionRate` trả về `100%` khi không có đơn hàng nào (`ordersCurrentCount === 0`).
      - `asset.ordersCount` tăng ngay lúc tạo đơn `NEW_REQUEST` và không giảm lại khi đơn bị `CANCELLED` hoặc bị xóa.

   ### 4.3. Tính năng Dở dang & Trải nghiệm Sản phẩm
   9. **Nhiều màn hình/nút bấm còn ở trạng thái tĩnh (Mocked):**
      - `ForgotPasswordView`: `handleSubmit` chưa gọi API xử lý khôi phục mật khẩu.
      - `AdminSettingsPage`: form cài đặt SĐT Zalo, email, tên miền chỉ chạy `alert(...)`, chưa lưu DB; thông tin liên hệ Zalo/ngân hàng đang hardcode rải rác ở nhiều file.
      - `/profile`: nút "Chỉnh sửa hồ sơ" và "Cài đặt" chưa mở form cập nhật; chưa có nút "Lưu vào bộ sưu tập" (`POST /assets/:id/save`) trên giao diện danh sách sản phẩm ở trang chủ.
   10. **Thiếu trang Chi tiết Sản phẩm & Phân trang Storefront:**
      - Khách hàng chưa xem được trang chi tiết riêng của từng template (mô tả đầy đủ, tech stack, ảnh chi tiết) trước khi mua; trang chủ cũng chưa có điều khiển phân trang dù Backend đã hỗ trợ `page`/`limit`.
   11. **Thiếu đồng bộ thương hiệu & tài liệu:**
      - Tên sản phẩm chưa nhất quán giữa **GiftSpace** và **GiftHub** (trong `seed.ts`, `settings/page.tsx`).
      - `README.md` mô tả Database là MySQL nhưng hướng dẫn `.env` lại ghi chuỗi kết nối PostgreSQL.
      - Chưa có bộ kiểm thử Unit/E2E cho các module nghiệp vụ (ngoài file `app.controller.spec.ts` mặc định).

   ---

   ## 5. Đề xuất Cải thiện theo Lộ trình Ưu tiên

   ### Giai đoạn 1 — Khẩn cấp (P0: Sửa lỗi chặn luồng & Bảo mật)
   - [ ] **Mở quyền đặt hàng cho `USER`:** Bỏ `@Roles(Role.ADMIN)` ở `@Post()` trong `OrderController` (chỉ yêu cầu `JwtAuthGuard`), đồng thời dùng `@CurrentUser('id')` để gán chủ đơn chính xác.
   - [ ] **Vá lỗ hổng leo thang quyền:** Tạo `UpdateProfileDto` riêng cho `PATCH /users/me` (loại bỏ hoàn toàn trường `role`, chỉ cho phép sửa `name`, `phone`, `avatar`, `password`).
   - [ ] **Sửa thứ tự route trong `AssetsController`:** Đưa `@Get('saved')` và `@Get('views/recent')` lên trước `@Get(':idOrSlug')`.
   - [ ] **Xử lý chuẩn hóa tiền tệ:** Thống nhất lưu giá hoặc cấu hình tỷ giá quy đổi USD → VND khi sinh mã VietQR (hoặc hiển thị song song USD/VND rõ ràng).
   - [ ] **Bảo mật OAuth Callback:** Đổi cơ chế trả token qua URL query sang authorization code ngắn hạn (one-time code) hoặc set trực tiếp HTTP-only cookie; sửa `loginWithOAuth` trả về đúng `user.role`.

   ### Giai đoạn 2 — Ngắn hạn (P1: Hoàn thiện Luồng Nghiệp vụ Cốt lõi)
   - [ ] **Tích hợp thanh toán tự động (PayOS Webhook):** Tận dụng thư viện `@payos/node` đã cài sẵn để tự động đối soát giao dịch và chuyển trạng thái đơn sang `CONTACTED`/`IN_PROGRESS` ngay khi tiền về, loại bỏ thao tác duyệt tay.
   - [ ] **Chuẩn hóa logic Coupon & Transaction:** Đưa thao tác cập nhật `coupon.usedCount` vào bên trong `prisma.$transaction`, trả về lỗi rõ ràng (`400 Bad Request`) nếu mã giảm giá không hợp lệ/hết hạn, và bổ sung API kiểm tra mã giảm giá trước khi đặt đơn.
   - [ ] **Hoàn thiện trải nghiệm mua sắm:** Bổ sung trang chi tiết sản phẩm (`/assets/[slug]`), nút Lưu sản phẩm (`SavedAsset`) trên trang chủ, tab Bộ sưu tập đã lưu trong `/profile`, và phân trang trên Storefront.
   - [ ] **Đồng bộ số liệu thật cho Admin:** Tính `ordersCount` và doanh thu Top Templates dựa trên các đơn `COMPLETED` thực tế; chuyển `AdminSettingsPage` sang lưu trữ DB để dùng chung số Zalo/Email/Ngân hàng trên toàn hệ thống.

   ### Giai đoạn 3 — Trung & Dài hạn (P2: Mở rộng & Tối ưu Vận hành)
   - [ ] **Xây dựng module Quản lý Coupon & Quên mật khẩu:** Thêm CRUD Coupon trong `/admin` và luồng gửi OTP/Link đặt lại mật khẩu qua Email cho `ForgotPasswordView`.
   - [ ] **Hệ thống Thông báo (Notifications):** Gửi email/Zalo OA hoặc WebSocket alert cho Admin ngay khi có `NEW_REQUEST`, và gửi thông báo cho khách khi Admin cập nhật `resultUrl`.
   - [ ] **Hoàn thiện Kiểm thử & Tài liệu:** Bổ sung Unit/E2E tests cho các luồng Auth, Order, Payment; thống nhất thương hiệu **GiftSpace** và cập nhật lại `README.md` khớp với cấu hình MySQL thực tế.
   