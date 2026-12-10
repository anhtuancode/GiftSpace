// frontend/src/app/page.tsx
"use client";

import { useState, useEffect, FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, Monitor, Smartphone, ShoppingBag, Loader2, Heart } from "lucide-react";
import { useAuthModal } from "@/features/auth/store/use-auth-modal";
import { useDemoModal } from "@/features/demo/store/use-demo-modal";
import { getCurrentUser } from "@/features/auth/actions/get-current-user";
import { User } from "@/features/auth/types";
import { fetchAssets, AssetItem } from "@/features/assets/api/get-assets";
import {
  getSavedAssetsAction,
  toggleSaveAssetAction,
} from "@/features/profile/actions/profile.actions";
import { useToast } from "@/features/common/store/use-toast";

const CATEGORY_TAGS = [
  { label: "All", value: "ALL" },
  { label: "Web Design", value: "WEB_DESIGN" },
  { label: "Mobile Apps", value: "MOBILE_APPS" },
  { label: "E-commerce", value: "E_COMMERCE" },
  { label: "SaaS", value: "SAAS" },
  { label: "Portfolio", value: "PORTFOLIO" },
  { label: "Branding", value: "BRANDING" },
];

export default function HomePage() {
  const router = useRouter();
  const { openModal } = useAuthModal();
  const { openDemo } = useDemoModal();
  const { showToast } = useToast();

  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [assets, setAssets] = useState<AssetItem[]>([]);
  const [totalAssets, setTotalAssets] = useState<number>(0);
  const [page, setPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(true);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const [savingId, setSavingId] = useState<string | null>(null);

  // State lọc danh mục & tìm kiếm
  const [activeCategory, setActiveCategory] = useState<string>("ALL");
  const [searchInput, setSearchInput] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState<string>("");

  // 1. Lấy thông tin user đang đăng nhập & danh sách đã lưu
  useEffect(() => {
    async function checkAuth() {
      const user = await getCurrentUser();
      setCurrentUser(user);
      if (user) {
        const saved = await getSavedAssetsAction();
        setSavedIds(new Set(saved.map((item: any) => item.id)));
      }
    }
    checkAuth();
  }, []);

  // 2. Gọi API Backend lấy danh sách sản phẩm kèm phân trang
  useEffect(() => {
    async function loadAssets() {
      setLoading(true);
      try {
        const data = await fetchAssets({
          category: activeCategory,
          search: searchQuery,
          page,
          limit: 9,
        });
        setAssets(data.items);
        setTotalAssets(data.meta.total);
        setTotalPages(Math.max(1, data.meta.totalPages || 1));
      } catch (error) {
        console.error("Lỗi tải danh sách sản phẩm:", error);
      } finally {
        setLoading(false);
      }
    }
    loadAssets();
  }, [activeCategory, searchQuery, page]);

  // Submit thanh tìm kiếm
  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    setPage(1);
    setSearchQuery(searchInput.trim());
  };

  // Toggle lưu yêu thích
  const handleToggleSave = async (tpl: AssetItem) => {
    if (!currentUser) {
      openModal({
        id: tpl.id,
        title: tpl.title,
        price: formatPrice(tpl.price ?? tpl.basePrice),
        license: "Bản quyền thương mại",
        image: tpl.thumbnailUrl,
      });
      return;
    }

    setSavingId(tpl.id);
    const res = await toggleSaveAssetAction(tpl.id);
    setSavingId(null);

    if (!res.success) {
      showToast(res.message || "Không thể lưu sản phẩm.", "error");
      return;
    }

    setSavedIds((prev) => {
      const next = new Set(prev);
      if (res.isSaved) next.add(tpl.id);
      else next.delete(tpl.id);
      return next;
    });
    showToast(
      res.isSaved ? "Đã lưu vào Bộ sưu tập yêu thích!" : "Đã bỏ lưu sản phẩm.",
      "success",
    );
  };

  // Định dạng giá tiền chuẩn VNĐ (VD: 590000 -> "590.000đ")
  const formatPrice = (price?: string | number) => {
    if (price === undefined || price === null) return "0đ";
    const num = Number(price);
    return isNaN(num) ? "0đ" : `${Math.round(num).toLocaleString("vi-VN")}đ`;
  };

  // 3. Sự kiện bấm nút Web Demo
  const handleOpenWebDemo = (tpl: AssetItem) => {
    if (!currentUser) {
      openModal({
        id: tpl.id,
        title: tpl.title,
        price: formatPrice(tpl.price ?? tpl.basePrice),
        license: "Bản quyền thương mại",
        image: tpl.thumbnailUrl,
      });
      return;
    }
    if (tpl.webDemoUrl) {
      window.open(tpl.webDemoUrl, "_blank", "noopener,noreferrer");
    }
  };

  // 4. Sự kiện bấm nút Mobile Demo (Mở giả lập điện thoại nếu đã đăng nhập)
  const handleOpenMobileDemo = (tpl: AssetItem) => {
    const formattedPrice = formatPrice(tpl.price ?? tpl.basePrice);

    if (!currentUser) {
      openModal({
        id: tpl.id,
        title: tpl.title,
        price: formattedPrice,
        license: "Bản quyền thương mại",
        image: tpl.thumbnailUrl,
      });
    } else {
      openDemo({
        id: tpl.id,
        slug: tpl.slug,
        title: tpl.title,
        author: tpl.creator?.name || "Studio Aurora",
        price: formattedPrice,
        demoUrl: tpl.mobileDemoUrl || tpl.webDemoUrl || "https://nextjs.org",
        techStack: Array.isArray(tpl.techStack)
          ? tpl.techStack
          : ["Figma", "Next.js 15", "Tailwind"],
        description: tpl.description || undefined,
        mobilePerfScore: tpl.mobilePerfScore,
        interactiveSpeed: tpl.interactiveSpeed,
      });
    }
  };

  // 5. Sự kiện bấm nút Purchase / Mua ngay
  const handlePurchase = (tpl: AssetItem) => {
    const formattedPrice = formatPrice(tpl.price ?? tpl.basePrice);

    if (!currentUser) {
      openModal({
        id: tpl.id,
        title: tpl.title,
        price: formattedPrice,
        license: "Bản quyền thương mại",
        image: tpl.thumbnailUrl,
      });
    } else {
      router.push(`/checkout?slug=${tpl.slug}`);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* 1. Hero Section */}
      <div className="text-center space-y-4 max-w-3xl mx-auto pt-4">
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full border border-badge-border bg-badge-bg text-badge-text text-xs font-medium">
          <span className="text-primary">‹</span> Production-Ready Assets & UI Kits
        </div>

        <h1 className="font-serif text-4xl sm:text-5xl font-bold tracking-tight text-foreground leading-[1.15]">
          Curated Digital Assets & Web Templates
        </h1>

        <p className="text-sm sm:text-base text-muted-foreground max-w-2xl mx-auto leading-relaxed">
          Explore a hand-crafted library of production-ready web demos, responsive templates, and design system kits built for modern creators and dev teams.
        </p>

        {/* Thanh tìm kiếm */}
        <form onSubmit={handleSearchSubmit} className="pt-4 max-w-2xl mx-auto">
          <div className="flex items-center gap-2 bg-surface border border-border rounded-full p-1.5 pl-5 shadow-xs focus-within:border-primary focus-within:ring-1 focus-within:ring-primary/25 transition-colors">
            <Search className="w-4 h-4 text-muted-foreground shrink-0" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search templates, components, UI kits..."
              className="w-full text-sm bg-transparent focus:outline-none text-foreground placeholder:text-muted-foreground"
            />
            <button
              type="submit"
              className="bg-primary text-primary-foreground text-xs font-bold px-6 py-2.5 rounded-full hover:opacity-90 transition-opacity shrink-0 flex items-center gap-1.5 cursor-pointer shadow-md shadow-primary/25"
            >
              <span>Search</span>
            </button>
          </div>
        </form>
      </div>

      {/* 2. Filter Pills */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-b border-border/60 pb-4">
        <div className="flex items-center gap-2.5 overflow-x-auto w-full sm:w-auto no-scrollbar">
          {CATEGORY_TAGS.map((tag) => {
            const isActive = activeCategory === tag.value;
            return (
              <button
                key={tag.value}
                onClick={() => {
                  setActiveCategory(tag.value);
                  setPage(1);
                }}
                className={`px-4 py-1.5 text-xs font-medium rounded-full transition-colors whitespace-nowrap cursor-pointer ${isActive
                  ? "bg-primary text-primary-foreground shadow-sm shadow-primary/25"
                  : "bg-surface border border-border text-foreground/80 hover:bg-surface-hover hover:text-foreground"
                  }`}
              >
                {tag.label}
              </button>
            );
          })}
        </div>
        <span className="text-xs text-muted-foreground whitespace-nowrap self-end sm:self-center">
          Showing <strong className="text-foreground">{totalAssets}</strong> assets
        </span>
      </div>

      {/* 3. Cards Grid */}
      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center gap-3 text-muted-foreground">
          <Loader2 className="w-7 h-7 animate-spin text-primary" />
          <p className="text-xs font-medium">Đang tải danh sách sản phẩm...</p>
        </div>
      ) : assets.length === 0 ? (
        <div className="py-16 text-center space-y-3 bg-surface rounded-3xl border border-border p-8">
          <p className="text-sm font-semibold text-foreground">
            Không tìm thấy sản phẩm nào phù hợp.
          </p>
          <p className="text-xs text-muted-foreground">
            Hãy thử chọn danh mục khác hoặc xóa từ khóa tìm kiếm.
          </p>
          <button
            onClick={() => {
              setActiveCategory("ALL");
              setSearchInput("");
              setSearchQuery("");
            }}
            className="mt-2 px-4 py-2 rounded-full bg-primary text-primary-foreground text-xs font-bold cursor-pointer"
          >
            Xem tất cả sản phẩm
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {assets.map((tpl) => {
            const authorName = tpl.creator?.name || "Studio Aurora";
            const formattedPrice = formatPrice(tpl.price ?? tpl.basePrice);
            const isSaved = savedIds.has(tpl.id);

            return (
              <div
                key={tpl.id}
                className="bg-surface rounded-2xl border border-border overflow-hidden shadow-xs hover:border-primary/40 transition-colors flex flex-col"
              >
                {/* Ảnh Thumbnail, Nút Yêu thích & Badge Giá */}
                <div className="aspect-[16/10] w-full overflow-hidden bg-muted relative">
                  <Link href={`/assets/${tpl.slug}`} className="block w-full h-full">
                    <img
                      src={tpl.thumbnailUrl}
                      alt={tpl.title}
                      className="w-full h-full object-cover object-top hover:scale-105 transition-transform duration-300"
                    />
                  </Link>
                  <button
                    type="button"
                    disabled={savingId === tpl.id}
                    onClick={() => handleToggleSave(tpl)}
                    title={isSaved ? "Bỏ lưu yêu thích" : "Lưu vào bộ sưu tập"}
                    className={`absolute top-3 left-3 w-8 h-8 rounded-full backdrop-blur-xs flex items-center justify-center transition-all cursor-pointer ${
                      isSaved
                        ? "bg-primary text-white shadow-sm"
                        : "bg-black/55 text-white hover:bg-primary"
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${isSaved ? "fill-white" : ""}`} />
                  </button>
                  <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-black/70 backdrop-blur-xs text-white text-xs font-bold">
                    {formattedPrice}
                  </span>
                </div>

                {/* Nội dung Card */}
                <div className="p-4 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-1">
                    <Link
                      href={`/assets/${tpl.slug}`}
                      className="font-semibold text-sm text-foreground line-clamp-1 hover:text-primary transition-colors block"
                    >
                      {tpl.title}
                    </Link>
                    <p className="text-xs text-muted-foreground">
                      by <span className="font-medium text-foreground">{authorName}</span>
                      {tpl.version ? ` • ${tpl.version}` : ""}
                    </p>
                  </div>

                  {/* Cụm nút hành động */}
                  <div className="space-y-2 pt-2">
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <button
                        type="button"
                        onClick={() => handleOpenWebDemo(tpl)}
                        className="border border-border-elevated bg-surface-elevated rounded-lg py-1.5 flex items-center justify-center gap-1.5 text-muted-foreground dark:text-[#dfd5da] hover:text-foreground hover:bg-surface-elevated-hover transition-colors cursor-pointer"
                      >
                        <Monitor className="w-3.5 h-3.5" />
                        <span>Web Demo</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleOpenMobileDemo(tpl)}
                        className="border border-border-elevated bg-surface-elevated rounded-lg py-1.5 flex items-center justify-center gap-1.5 text-muted-foreground dark:text-[#dfd5da] hover:text-foreground hover:bg-surface-elevated-hover transition-colors cursor-pointer"
                      >
                        <Smartphone className="w-3.5 h-3.5" />
                        <span>Mobile Demo</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => handlePurchase(tpl)}
                      className="w-full bg-primary text-primary-foreground text-xs font-bold py-2.5 rounded-lg hover:opacity-90 transition-opacity flex items-center justify-center gap-1.5 cursor-pointer shadow-md shadow-primary/20"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      <span>
                        {currentUser ? `Mua ngay — ${formattedPrice}` : `Purchase — ${formattedPrice}`}
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 4. Pagination */}
      {totalPages > 1 && (
        <div className="flex flex-col items-center gap-3 pt-6">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-3 h-8 rounded-lg border border-border bg-surface hover:bg-surface-hover disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              ‹ Trước
            </button>

            {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pageNum) => (
              <button
                key={pageNum}
                type="button"
                onClick={() => setPage(pageNum)}
                className={`w-8 h-8 rounded-lg font-bold flex items-center justify-center transition-colors cursor-pointer ${
                  pageNum === page
                    ? "bg-primary text-primary-foreground shadow-sm shadow-primary/25"
                    : "border border-border bg-surface hover:bg-surface-hover text-foreground"
                }`}
              >
                {pageNum}
              </button>
            ))}

            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="px-3 h-8 rounded-lg border border-border bg-surface hover:bg-surface-hover disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              Sau ›
            </button>
          </div>
          <p className="text-[11px] text-muted-foreground">
            Trang {page} / {totalPages} • Tổng {totalAssets} sản phẩm
          </p>
        </div>
      )}
    </div>
  );
}