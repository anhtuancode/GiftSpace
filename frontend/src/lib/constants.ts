// src/lib/constants.ts

export interface NavCategory {
  name: string;
  slug: string;
  isHot?: boolean;
}

export const TOP_BAR_MESSAGE = "🎁 Miễn phí giao hàng cho đơn quà tặng từ 500.000đ | Giao nhanh 2H nội thành";

export const CATEGORIES: NavCategory[] = [
  { name: "Tất cả quà tặng", slug: "all" },
  { name: "Quà sinh nhật", slug: "birthday", isHot: true },
  { name: "Quà kỷ niệm", slug: "anniversary" },
  { name: "Quà cho bạn gái", slug: "for-her" },
  { name: "Quà cho bạn trai", slug: "for-him" },
  { name: "Quà doanh nghiệp", slug: "corporate" },
  { name: "Hộp quà & Thiệp", slug: "gift-boxes" },
];

export const FOOTER_SECTIONS = [
  {
    title: "Về GiftSpace",
    links: [
      { label: "Giới thiệu thương hiệu", href: "/about" },
      { label: "Tuyển dụng", href: "/careers" },
      { label: "Hệ thống cửa hàng", href: "/stores" },
      { label: "Blog ý tưởng quà tặng", href: "/blog" },
    ],
  },
  {
    title: "Hỗ trợ khách hàng",
    links: [
      { label: "Hướng dẫn đặt hàng & gói quà", href: "/guide" },
      { label: "Chính sách đổi trả quà", href: "/policy" },
      { label: "Kiểm tra đơn hàng", href: "/profile/orders" },
      { label: "Câu hỏi thường gặp (FAQ)", href: "/faq" },
    ],
  },
  {
    title: "Chính sách",
    links: [
      { label: "Chính sách vận chuyển", href: "/shipping" },
      { label: "Chính sách bảo mật", href: "/privacy" },
      { label: "Điều khoản dịch vụ", href: "/terms" },
    ],
  },
];