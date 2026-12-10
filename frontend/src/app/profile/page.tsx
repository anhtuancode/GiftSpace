import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentUser } from "@/features/auth/actions/get-current-user";
import {
  getMyPurchasedOrdersAction,
  getProfileOverviewAction,
  getRecentViewedAssetsAction,
  getSavedAssetsAction,
} from "@/features/profile/actions/profile.actions";
import { EditProfileButton } from "@/features/profile/components/edit-profile-modal";
import { SavedAssetsSection } from "@/features/profile/components/saved-assets-section";
import {
  Sparkles,
  ShoppingBag,
  Clock,
  Bookmark,
  Settings,
  ShieldCheck,
  Edit3,
  ExternalLink,
  ChevronRight,
  HelpCircle,
  CheckCircle2,
  Search,
  Globe,
  Eye,
  PackageX,
} from "lucide-react";

export const instant = false;

interface ProfilePageProps {
  searchParams: Promise<{
    category?: string;
    keyword?: string;
    tab?: string;
  }>;
}

// Hàm format thời gian xem tương đối
function formatTimeAgo(dateString: string) {
  const diffInHours = Math.floor(
    (new Date().getTime() - new Date(dateString).getTime()) / (1000 * 60 * 60)
  );

  if (diffInHours < 1) return "Vừa xem xong";
  if (diffInHours < 24) return `Xem cách đây ${diffInHours} giờ`;
  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays === 1) return "Xem hôm qua";
  if (diffInDays < 7) return `Xem ${diffInDays} ngày trước`;
  return `Xem ${Math.floor(diffInDays / 7)} tuần trước`;
}

export default async function ProfilePage({ searchParams }: ProfilePageProps) {
  // 1. Kiểm tra xác thực User
  const user = await getCurrentUser();
  if (!user) {
    redirect("/");
  }

  const { category = "ALL", keyword = "", tab = "orders" } = await searchParams;
  const activeTab = tab === "saved" || tab === "recent" ? tab : "orders";

  // 2. Gọi song song các Server Actions từ Backend
  const [overviewData, ordersResult, recentViews, savedAssets] = await Promise.all([
    getProfileOverviewAction(),
    getMyPurchasedOrdersAction(category, keyword),
    getRecentViewedAssetsAction(),
    getSavedAssetsAction(),
  ]);

  const stats = overviewData?.stats || {
    purchasedCount: 0,
    viewedCount: 0,
    savedCount: 0,
  };

  const purchasedOrders = ordersResult?.data || [];
  const categoryCounts = ordersResult?.categoryCounts || { ALL: 0 };

  const displayName = user.name || user.email.split("@")[0];
  const initial = displayName.charAt(0).toUpperCase();

  // Định dạng ngày tham gia
  const joinDate = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString("vi-VN", {
        month: "2-digit",
        year: "numeric",
      })
    : "03/2025";

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 text-foreground">
      {/* 1. Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-muted-foreground">
        <Link href="/" className="hover:text-foreground transition-colors">
          Trang chủ
        </Link>
        <span>/</span>
        <Link href="/profile" className="hover:text-foreground transition-colors">
          Tài khoản
        </Link>
        <span>/</span>
        <span className="text-primary font-medium">Thông tin cá nhân</span>
      </nav>

      {/* 2. User Info Card */}
      <div className="bg-surface border border-border rounded-3xl p-6 sm:p-7 shadow-xs">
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
              <div className="absolute -bottom-1.5 -right-1.5 bg-primary text-primary-foreground p-1 rounded-full border-2 border-surface">
                <Sparkles className="w-3 h-3" />
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-2xl font-bold tracking-tight text-foreground">{displayName}</h1>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-badge-bg text-badge-text border border-badge-border">
                  <Sparkles className="w-3 h-3 text-primary" /> PRO MEMBER
                </span>
              </div>
              <p className="text-xs text-muted-foreground">
                {user.phone ? `SĐT Zalo: ${user.phone}` : "Software Engineer & Creator"}
              </p>
              <div className="flex items-center gap-4 text-xs text-muted-foreground pt-1 flex-wrap">
                <span>@{user.email.split("@")[0]}</span>
                <span>•</span>
                <span>{user.email}</span>
                <span>•</span>
                <span>Thành viên từ {joinDate}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <EditProfileButton
              user={{
                name: user.name,
                phone: user.phone,
                avatar: user.avatar,
                email: user.email,
              }}
            />
          </div>
        </div>

        {/* Counter Pills (3 Thẻ thống kê từ Backend UsersModule) */}
        <div className="grid grid-cols-3 gap-3 pt-6 mt-6 border-t border-border/60">
          <div className="p-3 rounded-2xl bg-surface-recessed border border-border flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-badge-bg border border-badge-border text-primary dark:text-[#f47296] flex items-center justify-center shrink-0">
              <ShoppingBag className="w-4 h-4" />
            </div>
            <div>
              <p className="text-lg font-bold text-foreground leading-none">{stats.purchasedCount}</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">Mẫu đã mua</p>
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-surface-recessed border border-border flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-badge-bg border border-badge-border text-primary dark:text-[#f47296] flex items-center justify-center shrink-0">
              <Clock className="w-4 h-4" />
            </div>
            <div>
              <p className="text-lg font-bold text-foreground leading-none">{stats.viewedCount}</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">Đã lưu & Xem</p>
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-surface-recessed border border-border flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-badge-bg border border-badge-border text-primary dark:text-[#f47296] flex items-center justify-center shrink-0">
              <Bookmark className="w-4 h-4" />
            </div>
            <div>
              <p className="text-lg font-bold text-foreground leading-none">{stats.savedCount}</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">Bộ sưu tập</p>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Section Tabs */}
      <div className="flex items-center justify-between overflow-x-auto pb-1 gap-3 no-scrollbar">
        <div className="flex items-center gap-2">
          <Link
            href="/profile?tab=orders"
            className={`px-4 py-2 rounded-xl font-semibold text-xs flex items-center gap-2 transition-colors whitespace-nowrap ${
              activeTab === "orders"
                ? "bg-primary text-primary-foreground shadow-md shadow-primary/25"
                : "bg-surface border border-border text-muted-foreground hover:text-foreground hover:bg-surface-elevated"
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Lịch sử mua hàng</span>
            <span
              className={`px-1.5 rounded-full text-[10px] ${
                activeTab === "orders"
                  ? "bg-white/20 text-primary-foreground"
                  : "bg-surface-elevated border border-border-elevated text-muted-foreground"
              }`}
            >
              {stats.purchasedCount}
            </span>
          </Link>

          <Link
            href="/profile?tab=saved"
            className={`px-4 py-2 rounded-xl font-semibold text-xs flex items-center gap-2 transition-colors whitespace-nowrap ${
              activeTab === "saved"
                ? "bg-primary text-primary-foreground shadow-md shadow-primary/25"
                : "bg-surface border border-border text-muted-foreground hover:text-foreground hover:bg-surface-elevated"
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span>Bộ sưu tập đã lưu</span>
            <span
              className={`px-1.5 rounded-full text-[10px] ${
                activeTab === "saved"
                  ? "bg-white/20 text-primary-foreground"
                  : "bg-surface-elevated border border-border-elevated text-muted-foreground"
              }`}
            >
              {savedAssets.length}
            </span>
          </Link>

          <Link
            href="/profile?tab=recent"
            className={`px-4 py-2 rounded-xl font-semibold text-xs flex items-center gap-2 transition-colors whitespace-nowrap ${
              activeTab === "recent"
                ? "bg-primary text-primary-foreground shadow-md shadow-primary/25"
                : "bg-surface border border-border text-muted-foreground hover:text-foreground hover:bg-surface-elevated"
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Lịch sử xem gần đây</span>
            <span
              className={`px-1.5 rounded-full text-[10px] ${
                activeTab === "recent"
                  ? "bg-white/20 text-primary-foreground"
                  : "bg-surface-elevated border border-border-elevated text-muted-foreground"
              }`}
            >
              {recentViews.length}
            </span>
          </Link>
        </div>

        <div className="flex items-center gap-1.5 text-xs text-muted-foreground shrink-0 pl-2">
          <ShieldCheck className="w-3.5 h-3.5 text-primary" />
          <span>Bản quyền thương mại vĩnh viễn</span>
        </div>
      </div>

      {/* 4. Filter Bar & Search (hiển thị khi ở tab Lịch sử mua hàng) */}
      {activeTab === "orders" && (
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-surface p-2.5 rounded-2xl border border-border">
        {/* Render danh mục thực tế từ backend */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto">
          {Object.entries(categoryCounts).map(([catKey, count]) => {
            const isActive = category === catKey;
            return (
              <Link
                key={catKey}
                href={`/profile?category=${catKey}`}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                  isActive
                    ? "bg-primary text-primary-foreground shadow-xs shadow-primary/25"
                    : "bg-surface-recessed border border-border text-muted-foreground hover:text-foreground hover:bg-surface-elevated"
                }`}
              >
                {catKey === "ALL" ? `TẤT CẢ (${count})` : `${catKey} (${count})`}
              </Link>
            );
          })}
        </div>

        <form method="GET" className="flex items-center gap-2 w-full sm:w-auto">
          <input type="hidden" name="category" value={category} />
          <div className="relative flex-1 sm:w-56">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              name="keyword"
              defaultValue={keyword}
              placeholder="Tìm đơn hàng..."
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl bg-surface-recessed border border-border focus:outline-none focus:border-primary text-foreground placeholder:text-muted-foreground"
            />
          </div>
          <select className="px-3 py-1.5 rounded-xl text-xs bg-surface-recessed border border-border text-foreground focus:outline-none focus:border-primary">
            <option className="bg-surface text-foreground">Mới mua nhất</option>
            <option className="bg-surface text-foreground">Cũ nhất</option>
          </select>
        </form>
      </div>
      )}

      {/* 5. Main 2-Column Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          {activeTab === "saved" ? (
            <SavedAssetsSection initialAssets={savedAssets} />
          ) : purchasedOrders.length === 0 ? (
            <div className="p-12 text-center bg-surface border border-border rounded-3xl space-y-3">
              <PackageX className="w-10 h-10 text-muted-foreground mx-auto stroke-1" />
              <p className="text-sm font-bold text-foreground">Chưa có đơn hàng nào</p>
              <p className="text-xs text-muted-foreground">
                Bạn chưa đặt mua mẫu template nào trong danh mục này.
              </p>
            </div>
          ) : (
            purchasedOrders.map((item: any) => (
              <div
                key={item.id}
                className="bg-surface border border-border rounded-3xl p-5 shadow-xs space-y-4 hover:border-primary/40 transition-colors"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="flex items-start gap-3.5">
                    <img
                      src={
                        item.asset?.thumbnailUrl ||
                        "https://images.unsplash.com/photo-1497366216548-37526070297c?w=300"
                      }
                      alt={item.asset?.title || "Template"}
                      className="w-16 h-16 rounded-2xl object-cover border border-border shrink-0"
                    />
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold tracking-wider text-badge-text bg-badge-bg border border-badge-border px-2 py-0.5 rounded-md">
                        {item.asset?.category || "TEMPLATE"}
                      </span>
                      <h3 className="font-bold text-sm text-foreground">{item.asset?.title}</h3>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground flex-wrap">
                        <span>
                          {item.status === "NEW_REQUEST" ? "Chờ thanh toán" : "Đã thanh toán"}
                        </span>
                        <span>•</span>
                        <span>
                          {Array.isArray(item.asset?.techStack)
                            ? item.asset.techStack.join(" + ")
                            : "Web App Demo"}
                        </span>
                      </div>
                      <p className="text-[11px] text-muted-foreground">Mã đơn: #{item.orderCode}</p>
                    </div>
                  </div>

                  <div className="text-right sm:self-start">
                    <p className="text-base font-bold text-foreground">
                      {Math.round(Number(item.totalAmount || 0)).toLocaleString("vi-VN")}đ
                    </p>
                    <span
                      className={`inline-flex items-center gap-1 text-[10px] font-bold ${
                        item.status === "COMPLETED"
                          ? "text-emerald-600 dark:text-[#e5dce0]"
                          : item.status === "NEW_REQUEST"
                            ? "text-amber-600 dark:text-[#f47296]"
                            : "text-primary"
                      }`}
                    >
                      <CheckCircle2 className="w-3 h-3" /> {item.statusLabel || "ĐÃ HOÀN TẤT"}
                    </span>
                  </div>
                </div>

                {/* Action Buttons: Theo dõi tiến độ, thanh toán hoặc xem Demo */}
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-border/60 flex-wrap">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Link
                      href={
                        item.status === "NEW_REQUEST"
                          ? `/checkout/payment/${item.orderCode}`
                          : `/order-tracking/${item.orderCode}`
                      }
                      className="px-3.5 py-1.5 rounded-xl bg-primary text-primary-foreground text-xs font-bold flex items-center gap-1.5 hover:opacity-90 transition-opacity shadow-sm shadow-primary/20"
                    >
                      <span>
                        {item.status === "NEW_REQUEST" ? "Thanh toán ngay" : "Theo dõi tiến độ"}
                      </span>
                    </Link>
                    {item.asset?.webDemoUrl && (
                      <a
                        href={item.asset.webDemoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3.5 py-1.5 rounded-xl border border-border-elevated bg-surface-elevated hover:bg-surface-elevated-hover text-xs font-semibold flex items-center gap-1.5 transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5 text-muted-foreground" />
                        <span>Xem lại Demo mẫu</span>
                      </a>
                    )}
                  </div>

                  {item.resultUrl ? (
                    <a
                      href={item.resultUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="px-4 py-2 rounded-xl bg-primary text-primary-foreground font-bold text-xs hover:opacity-90 flex items-center gap-1.5 transition-opacity"
                    >
                      <Globe className="w-3.5 h-3.5" />
                      <span>Truy cập website của bạn</span>
                    </a>
                  ) : (
                    <span className="text-xs text-muted-foreground italic">
                      Admin đang tiến hành cấu hình sản phẩm
                    </span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Right: Sidebar Helper Boxes */}
        <div className="space-y-4">
          <div className="bg-surface border border-border rounded-3xl p-5 shadow-xs space-y-4">
            <div className="flex items-center gap-2 text-foreground font-bold text-sm">
              <HelpCircle className="w-4 h-4 text-primary" />
              <span>Trợ giúp & Hỗ trợ kỹ thuật</span>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Bạn cần hỗ trợ thay đổi tên miền, chỉnh sửa nội dung hoặc thêm tính năng cho website?
            </p>

            <div className="space-y-1.5 text-xs">
              <button className="w-full p-2.5 rounded-xl hover:bg-surface-elevated flex items-center justify-between transition-colors text-left cursor-pointer">
                <span>Quy trình bàn giao sản phẩm</span>
                <ChevronRight className="w-3.5 h-3.5 text-muted-foreground" />
              </button>
              <button className="w-full p-2.5 rounded-xl hover:bg-surface-elevated flex items-center justify-between transition-colors text-left cursor-pointer">
                <span>Yêu cầu xuất hóa đơn điện tử</span>
                <ChevronRight className="w-3.5 h-3.5 text-muted-foreground" />
              </button>
              <button className="w-full p-2.5 rounded-xl hover:bg-surface-elevated flex items-center justify-between transition-colors text-left cursor-pointer">
                <span>Trao đổi với Admin qua Zalo</span>
                <ChevronRight className="w-3.5 h-3.5 text-muted-foreground" />
              </button>
            </div>

            <div className="p-3 rounded-2xl bg-badge-bg border border-badge-border text-[11px] text-muted-foreground leading-relaxed">
              Mỗi sản phẩm hoàn thiện tại GiftSpace đều được hỗ trợ kỹ thuật và bảo hành vận hành 12 tháng.
            </div>
          </div>

          <div className="bg-surface border border-border rounded-3xl p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-foreground font-bold text-sm">
                <Sparkles className="w-4 h-4 text-primary" />
                <span>Bạn muốn tùy chỉnh thêm?</span>
              </div>
              <ExternalLink className="w-3.5 h-3.5 text-muted-foreground" />
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Gửi yêu cầu nâng cấp giao diện, tích hợp thanh toán tự động hoặc xây dựng app mobile.
            </p>
          </div>
        </div>
      </div>

      {/* 6. Recent Viewed Section (Dữ liệu thực từ AssetsModule) */}
      <div className="pt-4 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-primary" />
            <h2 className="text-base font-bold text-foreground">Lịch sử xem gần đây</h2>
            <span className="text-xs text-muted-foreground">
              Các sản phẩm bạn vừa khám phá trong 30 ngày qua
            </span>
          </div>
        </div>

        {recentViews.length === 0 ? (
          <div className="p-8 text-center bg-surface border border-border rounded-2xl text-xs text-muted-foreground">
            Chưa có sản phẩm nào trong lịch sử xem.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {recentViews.map((item: any) => (
              <div
                key={item.assetId}
                className="bg-surface border border-border rounded-2xl overflow-hidden p-3 space-y-3 shadow-xs hover:border-primary/40 transition-colors flex flex-col justify-between"
              >
                <div className="space-y-2.5">
                  <div className="aspect-[16/10] rounded-xl overflow-hidden relative">
                    <img
                      src={item.thumbnailUrl || "https://images.unsplash.com/photo-1513694203232-719a280e022f?w=400"}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute bottom-2 left-2 bg-black/60 backdrop-blur-xs text-white text-[10px] px-2 py-0.5 rounded-md">
                      {formatTimeAgo(item.viewedAt)}
                    </span>
                    <span className="absolute bottom-2 right-2 bg-black/60 backdrop-blur-xs text-white text-[10px] font-bold px-2 py-0.5 rounded-md">
                      ${item.price}
                    </span>
                  </div>
                  <div>
                    <h4 className="font-bold text-xs text-foreground line-clamp-1">{item.title}</h4>
                    <p className="text-[11px] text-muted-foreground line-clamp-2 mt-0.5">
                      {item.description || "Mẫu giao diện thiết kế chuyên nghiệp, chuẩn responsive."}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-border/60">
                  {item.webDemoUrl ? (
                    <a
                      href={item.webDemoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="py-1.5 rounded-lg border border-border-elevated bg-surface-elevated text-[11px] font-medium hover:bg-surface-elevated-hover text-center transition-colors"
                    >
                      Xem lại Demo
                    </a>
                  ) : (
                    <button className="py-1.5 rounded-lg border border-border-elevated bg-surface-elevated text-[11px] font-medium opacity-50 cursor-not-allowed text-center">
                      Xem Demo
                    </button>
                  )}

                  <Link
                    href={`/assets/${item.slug || item.assetId}`}
                    className="py-1.5 rounded-lg bg-primary text-primary-foreground text-[11px] font-bold hover:opacity-90 text-center transition-opacity"
                  >
                    Đặt mua
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}