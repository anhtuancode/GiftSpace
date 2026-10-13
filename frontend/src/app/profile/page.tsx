// src/app/profile/page.tsx
import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentUser } from "@/features/auth/actions/get-current-user";
import {
  Sparkles,
  ShoppingBag,
  Clock,
  Bookmark,
  Settings,
  ShieldCheck,
  Edit3,
  Download,
  Key,
  FileText,
  Search,
  ExternalLink,
  ChevronRight,
  HelpCircle,
  Headphones,
  CheckCircle2,
} from "lucide-react";

export default async function ProfilePage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/");
  }

  const displayName = user.name || user.email.split("@")[0];
  const initial = displayName.charAt(0).toUpperCase();

  const PURCHASED_ITEMS = [
    {
      id: "ORD-9842",
      title: "Lumina Agency & Portfolio Template",
      category: "WEB TEMPLATE",
      date: "18/10/2026",
      price: "$149.00",
      license: "Extended License ($149)",
      tech: "Figma + Next.js 14",
      version: "Phiên bản v3.4 (Cập nhật 2 ngày trước)",
      image: "https://images.unsplash.com/photo-1497366216548-37526070297c?w=300&auto=format&fit=crop&q=80",
      fileSize: "128MB",
    },
    {
      id: "ORD-8521",
      title: "Atelier Minimal E-Commerce UI Kit",
      category: "UI KIT",
      date: "04/09/2026",
      price: "$49.00",
      license: "Standard License ($49)",
      tech: "Figma + React Tailwind",
      hasUpdate: "Có bản cập nhật mới v2.1 (Tối ưu Dark mode & Icon)",
      image: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=300&auto=format&fit=crop&q=80",
    },
    {
      id: "ORD-7190",
      title: "Nexus SaaS Dashboard Design System",
      category: "DESIGN SYSTEM",
      date: "15/07/2026",
      price: "$59.00",
      license: "Standard License ($59)",
      tech: "Figma Design Library",
      image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=300&auto=format&fit=crop&q=80",
    },
  ];

  const RECENT_VIEWED = [
    {
      id: 1,
      title: "MonoHaus Minimal Architecture Webflow",
      desc: "Mẫu website portfolio kiến trúc hiện đại, tương thích hoàn hảo Webflow CMS...",
      price: "$69",
      time: "Xem cách đây 2 giờ",
      image: "https://images.unsplash.com/photo-1513694203232-719a280e022f?w=400&auto=format&fit=crop&q=80",
    },
    {
      id: 2,
      title: "Komorebi Editorial Lifestyle Magazine",
      desc: "Bố cục báo chí cao cấp cho các trang tin phong cách sống, du lịch văn hóa và tạp chí...",
      price: "$39",
      time: "Xem hôm qua",
      image: "https://images.unsplash.com/photo-1509319117193-57bab727e09d?w=400&auto=format&fit=crop&q=80",
    },
    {
      id: 3,
      title: "Finova Fintech Mobile & Web App UI",
      desc: "Hơn 160 màn hình UI thiết kế thanh toán, ví điện tử, quản lý tài sản cá nhân...",
      price: "$89",
      time: "Xem 3 ngày trước",
      image: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=400&auto=format&fit=crop&q=80",
    },
    {
      id: 4,
      title: "Verve Modern Brand Identity Mockup Kit",
      desc: "Bộ 24 mockup nhận diện thương hiệu độ phân giải 6K, hỗ trợ Smart Objects và kéo-thả...",
      price: "$29",
      time: "Xem tuần trước",
      image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400&auto=format&fit=crop&q=80",
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 text-foreground">
      {/* 1. Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-muted-foreground">
        <Link href="/" className="hover:text-foreground transition-colors">Trang chủ</Link>
        <span>/</span>
        <Link href="/profile" className="hover:text-foreground transition-colors">Tài khoản</Link>
        <span>/</span>
        <span className="text-primary font-medium">Thông tin cá nhân</span>
      </nav>

      {/* 2. User Info Card */}
      <div className="bg-white dark:bg-[#181216] border border-border dark:border-[#2a1d25] rounded-3xl p-6 sm:p-7 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="relative">
              <div className="w-20 h-20 rounded-2xl overflow-hidden bg-primary/10 border border-primary/20 flex items-center justify-center text-primary text-2xl font-bold">
                {user.avatar ? (
                  <img src={user.avatar} alt={displayName} className="w-full h-full object-cover" />
                ) : (
                  <span>{initial}</span>
                )}
              </div>
              <div className="absolute -bottom-1.5 -right-1.5 bg-primary text-white p-1 rounded-full border-2 border-white dark:border-[#181216]">
                <Sparkles className="w-3 h-3" />
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-2xl font-bold tracking-tight text-foreground">{displayName}</h1>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">
                  <Sparkles className="w-3 h-3" /> PRO MEMBER
                </span>
              </div>
              <p className="text-xs text-muted-foreground">Software Engineer & Creator</p>
              <div className="flex items-center gap-4 text-xs text-muted-foreground pt-1 flex-wrap">
                <span>@{user.email.split("@")[0]}</span>
                <span>•</span>
                <span>{user.email}</span>
                <span>•</span>
                <span>Thành viên từ 03/2025</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button className="px-4 py-2 rounded-xl border border-border dark:border-[#2a1d25] bg-surface dark:bg-[#1d1419] hover:bg-surface-hover text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer">
              <Edit3 className="w-3.5 h-3.5" />
              <span>Chỉnh sửa hồ sơ</span>
            </button>
            <button className="px-3.5 py-2 rounded-xl bg-primary/10 text-primary hover:bg-primary/20 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer">
              <Settings className="w-3.5 h-3.5" />
              <span>Cài đặt</span>
            </button>
          </div>
        </div>

        {/* Counter Pills */}
        <div className="grid grid-cols-3 gap-3 pt-6 mt-6 border-t border-border/60 dark:border-[#2a1d25]">
          <div className="p-3 rounded-2xl bg-surface dark:bg-[#1d1419] border border-border/80 dark:border-[#2a1d25] flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <ShoppingBag className="w-4 h-4" />
            </div>
            <div>
              <p className="text-lg font-bold text-foreground leading-none">14</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">Mẫu đã mua</p>
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-surface dark:bg-[#1d1419] border border-border/80 dark:border-[#2a1d25] flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <Clock className="w-4 h-4" />
            </div>
            <div>
              <p className="text-lg font-bold text-foreground leading-none">48</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">Đã lưu & Xem</p>
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-surface dark:bg-[#1d1419] border border-border/80 dark:border-[#2a1d25] flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <Bookmark className="w-4 h-4" />
            </div>
            <div>
              <p className="text-lg font-bold text-foreground leading-none">3</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">Bộ sưu tập</p>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Section Tabs */}
      <div className="flex items-center justify-between overflow-x-auto pb-1 gap-3 no-scrollbar">
        <div className="flex items-center gap-2">
          <button className="px-4 py-2 rounded-xl bg-primary text-primary-foreground font-semibold text-xs flex items-center gap-2 shadow-sm cursor-pointer">
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Lịch sử mua hàng</span>
            <span className="px-1.5 py-0.2 rounded-full bg-white/20 text-[10px]">14</span>
          </button>
          <button className="px-4 py-2 rounded-xl bg-white dark:bg-[#181216] border border-border dark:border-[#2a1d25] text-muted-foreground hover:text-foreground text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer">
            <Clock className="w-3.5 h-3.5" />
            <span>Lịch sử xem gần đây</span>
            <span className="text-[10px] text-muted-foreground">26</span>
          </button>
          <button className="px-4 py-2 rounded-xl bg-white dark:bg-[#181216] border border-border dark:border-[#2a1d25] text-muted-foreground hover:text-foreground text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer">
            <Bookmark className="w-3.5 h-3.5" />
            <span>Bộ sưu tập đã lưu</span>
            <span className="text-[10px] text-muted-foreground">3</span>
          </button>
          <button className="px-4 py-2 rounded-xl bg-white dark:bg-[#181216] border border-border dark:border-[#2a1d25] text-muted-foreground hover:text-foreground text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer">
            <Settings className="w-3.5 h-3.5" />
            <span>Cài đặt & Thanh toán</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5 text-xs text-muted-foreground shrink-0 pl-2">
          <ShieldCheck className="w-3.5 h-3.5 text-primary" />
          <span>Bản quyền thương mại vĩnh viễn</span>
        </div>
      </div>

      {/* 4. Filter Bar & Search */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white dark:bg-[#181216] p-2.5 rounded-2xl border border-border dark:border-[#2a1d25]">
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto">
          {["TẤT CẢ (14)", "WEB TEMPLATE (8)", "UI KITS (4)", "FIGMA FILES (2)"].map((tag, idx) => (
            <button
              key={tag}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                idx === 0
                  ? "bg-primary text-primary-foreground"
                  : "bg-surface dark:bg-[#1d1419] border border-border/80 dark:border-[#2a1d25] text-muted-foreground hover:text-foreground"
              }`}
            >
              {tag}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-56">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Tìm đơn hàng..."
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl bg-surface dark:bg-[#1d1419] border border-border/80 dark:border-[#2a1d25] focus:outline-none focus:border-primary text-foreground placeholder:text-muted-foreground"
            />
          </div>
          <select className="px-3 py-1.5 rounded-xl text-xs bg-surface dark:bg-[#1d1419] border border-border/80 dark:border-[#2a1d25] text-foreground focus:outline-none focus:border-primary">
            <option>Mới mua nhất</option>
            <option>Cũ nhất</option>
          </select>
        </div>
      </div>

      {/* 5. Main 2-Column Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Purchased Orders List (2 Columns wide) */}
        <div className="lg:col-span-2 space-y-4">
          {PURCHASED_ITEMS.map((item) => (
            <div
              key={item.id}
              className="bg-white dark:bg-[#181216] border border-border dark:border-[#2a1d25] rounded-3xl p-5 shadow-xs space-y-4 hover:border-primary/40 transition-colors"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-16 h-16 rounded-2xl object-cover border border-border/80 dark:border-[#2a1d25] shrink-0"
                  />
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold tracking-wider text-primary bg-primary/10 px-2 py-0.5 rounded-md">
                      {item.category}
                    </span>
                    <h3 className="font-bold text-sm text-foreground">{item.title}</h3>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground flex-wrap">
                      <span>{item.license}</span>
                      <span>•</span>
                      <span>{item.tech}</span>
                    </div>
                    <p className="text-[11px] text-muted-foreground">Mã đơn: #{item.id}</p>
                  </div>
                </div>

                <div className="text-right sm:self-start">
                  <p className="text-base font-bold text-foreground">{item.price}</p>
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="w-3 h-3" /> ĐÃ HOÀN TẤT
                  </span>
                </div>
              </div>

              {/* Status Note or Updates */}
              {item.version && (
                <div className="text-[11px] text-muted-foreground bg-surface dark:bg-[#1d1419] p-2.5 rounded-xl border border-border/60 dark:border-[#2a1d25] flex items-center justify-between">
                  <span>{item.version}</span>
                </div>
              )}
              {item.hasUpdate && (
                <div className="text-[11px] text-primary bg-primary/5 p-2.5 rounded-xl border border-primary/20 flex items-center justify-between">
                  <span>{item.hasUpdate}</span>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex items-center justify-between gap-2 pt-1 flex-wrap">
                <div className="flex items-center gap-2">
                  <button className="px-3.5 py-1.5 rounded-xl border border-border dark:border-[#2a1d25] hover:bg-surface text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer">
                    <Key className="w-3.5 h-3.5 text-muted-foreground" />
                    <span>Xem License Key / Hóa đơn VAT</span>
                  </button>
                  <button className="px-3 py-1.5 rounded-xl border border-border dark:border-[#2a1d25] hover:bg-surface text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer">
                    <FileText className="w-3.5 h-3.5 text-muted-foreground" />
                    <span>Hóa đơn</span>
                  </button>
                </div>

                <button className="px-4 py-2 rounded-xl bg-primary text-primary-foreground font-bold text-xs hover:opacity-90 flex items-center gap-1.5 transition-opacity cursor-pointer">
                  <Download className="w-3.5 h-3.5" />
                  <span>Tải xuống {item.fileSize ? `( .ZIP – ${item.fileSize} )` : ""}</span>
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Right: Sidebar Helper Boxes (1 Column wide) */}
        <div className="space-y-4">
          <div className="bg-white dark:bg-[#181216] border border-border dark:border-[#2a1d25] rounded-3xl p-5 shadow-xs space-y-4">
            <div className="flex items-center gap-2 text-foreground font-bold text-sm">
              <HelpCircle className="w-4 h-4 text-primary" />
              <span>Trợ giúp & Bản quyền</span>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Bạn cần hỗ trợ kích hoạt License Key hoặc giải đáp pháp lý dự án thương mại?
            </p>

            <div className="space-y-1.5 text-xs">
              <button className="w-full p-2.5 rounded-xl hover:bg-surface dark:hover:bg-[#1d1419] flex items-center justify-between transition-colors text-left cursor-pointer">
                <span>Quy chế cấp phép Extended</span>
                <ChevronRight className="w-3.5 h-3.5 text-muted-foreground" />
              </button>
              <button className="w-full p-2.5 rounded-xl hover:bg-surface dark:hover:bg-[#1d1419] flex items-center justify-between transition-colors text-left cursor-pointer">
                <span>Yêu cầu xuất hóa đơn điện tử</span>
                <ChevronRight className="w-3.5 h-3.5 text-muted-foreground" />
              </button>
              <button className="w-full p-2.5 rounded-xl hover:bg-surface dark:hover:bg-[#1d1419] flex items-center justify-between transition-colors text-left cursor-pointer">
                <span>Gặp chuyên viên kỹ thuật 1-1</span>
                <ChevronRight className="w-3.5 h-3.5 text-muted-foreground" />
              </button>
            </div>

            <div className="p-3 rounded-2xl bg-primary/5 border border-primary/20 text-[11px] text-muted-foreground leading-relaxed">
              Mỗi tài sản mua tại GiftHub đều được bảo hành & cập nhật trọn đời 12 tháng.
            </div>
          </div>

          <div className="bg-white dark:bg-[#181216] border border-border dark:border-[#2a1d25] rounded-3xl p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-foreground font-bold text-sm">
                <Sparkles className="w-4 h-4 text-primary" />
                <span>Tác giả đóng góp?</span>
              </div>
              <ExternalLink className="w-3.5 h-3.5 text-muted-foreground" />
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Mở gian hàng và bán asset thiết kế của bạn tới cộng đồng sáng tạo.
            </p>
          </div>
        </div>
      </div>

      {/* 6. Recent Viewed Section */}
      <div className="pt-4 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-primary" />
            <h2 className="text-base font-bold text-foreground">Lịch sử xem gần đây</h2>
            <span className="text-xs text-muted-foreground">Các sản phẩm bạn vừa khám phá trong 30 ngày qua</span>
          </div>
          <button className="text-xs text-muted-foreground hover:text-primary transition-colors cursor-pointer">
            Xóa lịch sử xem
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {RECENT_VIEWED.map((item) => (
            <div
              key={item.id}
              className="bg-white dark:bg-[#181216] border border-border dark:border-[#2a1d25] rounded-2xl overflow-hidden p-3 space-y-3 shadow-xs hover:border-primary/40 transition-colors flex flex-col justify-between"
            >
              <div className="space-y-2.5">
                <div className="aspect-[16/10] rounded-xl overflow-hidden relative">
                  <img src={item.image} alt={item.title} className="w-full h-full object-cover" />
                  <span className="absolute bottom-2 left-2 bg-black/60 backdrop-blur-xs text-white text-[10px] px-2 py-0.5 rounded-md">
                    {item.time}
                  </span>
                  <span className="absolute bottom-2 right-2 bg-black/60 backdrop-blur-xs text-white text-[10px] font-bold px-2 py-0.5 rounded-md">
                    {item.price}
                  </span>
                </div>
                <div>
                  <h4 className="font-bold text-xs text-foreground line-clamp-1">{item.title}</h4>
                  <p className="text-[11px] text-muted-foreground line-clamp-2 mt-0.5">{item.desc}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-border/60 dark:border-[#2a1d25]">
                <button className="py-1.5 rounded-lg border border-border text-[11px] font-medium hover:bg-surface text-center cursor-pointer">
                  Xem lại Demo
                </button>
                <button className="py-1.5 rounded-lg bg-primary text-primary-foreground text-[11px] font-bold hover:opacity-90 text-center cursor-pointer">
                  Mua ngay
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}