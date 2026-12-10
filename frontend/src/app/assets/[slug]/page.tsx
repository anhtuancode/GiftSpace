// frontend/src/app/assets/[slug]/page.tsx
"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Monitor,
  Smartphone,
  ShoppingBag,
  Heart,
  Gauge,
  Zap,
  Eye,
  CheckCircle2,
  Loader2,
  Layers,
} from "lucide-react";
import { fetchAssetBySlug, AssetItem } from "@/features/assets/api/get-assets";
import { getCurrentUser } from "@/features/auth/actions/get-current-user";
import {
  getSavedAssetsAction,
  recordAssetViewAction,
  toggleSaveAssetAction,
} from "@/features/profile/actions/profile.actions";
import { useAuthModal } from "@/features/auth/store/use-auth-modal";
import { useDemoModal } from "@/features/demo/store/use-demo-modal";
import { useToast } from "@/features/common/store/use-toast";
import { User } from "@/features/auth/types";

export default function AssetDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const router = useRouter();
  const { openModal } = useAuthModal();
  const { openDemo } = useDemoModal();
  const { showToast } = useToast();

  const [asset, setAsset] = useState<AssetItem | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    (async () => {
      setLoading(true);
      const [assetData, currentUser] = await Promise.all([
        fetchAssetBySlug(slug),
        getCurrentUser(),
      ]);

      if (!isMounted) return;
      setAsset(assetData);
      setUser(currentUser);

      if (assetData && currentUser) {
        recordAssetViewAction(assetData.id);
        const saved = await getSavedAssetsAction();
        if (isMounted) {
          setIsSaved(saved.some((item: any) => item.id === assetData.id));
        }
      }

      setLoading(false);
    })();

    return () => {
      isMounted = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-2 text-xs text-muted-foreground">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
        <span>Đang tải chi tiết sản phẩm...</span>
      </div>
    );
  }

  if (!asset) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="text-xl font-bold text-foreground">Không tìm thấy sản phẩm</h1>
        <p className="text-xs text-muted-foreground">
          Mẫu thiết kế bạn tìm kiếm không tồn tại hoặc đã ngừng cung cấp.
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-primary text-primary-foreground text-xs font-bold"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Quay lại trang chủ</span>
        </Link>
      </div>
    );
  }

  const priceNum = Math.round(Number(asset.price ?? asset.basePrice ?? 0));
  const originalPriceNum = Math.round(Number(asset.originalPrice ?? priceNum));
  const formattedPrice = `${priceNum.toLocaleString("vi-VN")}đ`;
  const formattedOriginalPrice = `${originalPriceNum.toLocaleString("vi-VN")}đ`;
  const techStack = Array.isArray(asset.techStack)
    ? asset.techStack
    : ["Figma", "Next.js", "Tailwind CSS"];

  const requireLogin = () => {
    openModal({
      id: asset.id,
      title: asset.title,
      price: formattedPrice,
      license: "Bản quyền thương mại",
      image: asset.thumbnailUrl,
    });
  };

  const handleToggleSave = async () => {
    if (!user) return requireLogin();
    setSaving(true);
    const res = await toggleSaveAssetAction(asset.id);
    setSaving(false);

    if (!res.success) {
      showToast(res.message || "Không thể lưu sản phẩm.", "error");
      return;
    }
    setIsSaved(Boolean(res.isSaved));
    showToast(
      res.isSaved ? "Đã lưu vào Bộ sưu tập yêu thích!" : "Đã bỏ lưu sản phẩm.",
      "success",
    );
  };

  const handleOpenWebDemo = () => {
    if (!user) return requireLogin();
    if (asset.webDemoUrl) {
      window.open(asset.webDemoUrl, "_blank", "noopener,noreferrer");
    } else {
      showToast("Sản phẩm này chưa có đường dẫn Web Demo.", "error");
    }
  };

  const handleOpenMobileDemo = () => {
    if (!user) return requireLogin();
    openDemo({
      id: asset.id,
      slug: asset.slug,
      title: asset.title,
      author: asset.creator?.name || "GiftSpace Studio",
      price: formattedPrice,
      demoUrl: asset.mobileDemoUrl || asset.webDemoUrl || "https://nextjs.org",
      techStack,
      description: asset.description || undefined,
      mobilePerfScore: asset.mobilePerfScore,
      interactiveSpeed: asset.interactiveSpeed,
    });
  };

  const handlePurchase = () => {
    if (!user) return requireLogin();
    router.push(`/checkout?slug=${asset.slug}`);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Breadcrumb */}
      <div className="flex items-center justify-between gap-4">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-primary transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Quay lại kho mẫu GiftSpace</span>
        </Link>

        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-badge-bg border border-badge-border text-badge-text text-[11px] font-bold">
          <Layers className="w-3.5 h-3.5 text-primary" />
          <span>{asset.category}</span>
        </span>
      </div>

      {/* Main 2-column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Preview Image & Description */}
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-3xl overflow-hidden border border-border bg-surface shadow-sm">
            <img
              src={asset.thumbnailUrl}
              alt={asset.title}
              className="w-full aspect-[16/10] object-cover object-top"
            />
          </div>

          <div className="bg-surface border border-border rounded-3xl p-6 space-y-4">
            <h2 className="text-base font-bold text-foreground">Mô tả chi tiết</h2>
            <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">
              {asset.description ||
                "Template thiết kế chuẩn hiện đại, tối ưu trải nghiệm trên cả Desktop và Mobile, hỗ trợ thiết lập & tùy biến nhanh chóng bởi đội ngũ GiftSpace."}
            </p>

            {/* Tech Stack */}
            <div className="pt-2 space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Công nghệ & Công cụ (Tech Stack)
              </p>
              <div className="flex flex-wrap gap-2">
                {techStack.map((tech) => (
                  <span
                    key={tech}
                    className="px-3 py-1 rounded-full text-xs font-semibold bg-badge-bg text-badge-text border border-badge-border"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Pricing, Performance & Actions */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-surface border border-border rounded-3xl p-6 shadow-xs space-y-5">
            <div className="space-y-2">
              <h1 className="text-2xl font-bold tracking-tight text-foreground leading-snug">
                {asset.title}
              </h1>
              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <Eye className="w-3.5 h-3.5" /> {asset.viewsCount} lượt xem
                </span>
                <span>•</span>
                <span className="inline-flex items-center gap-1">
                  <ShoppingBag className="w-3.5 h-3.5" /> {asset.ordersCount} lượt hoàn tất
                </span>
              </div>
            </div>

            {/* Price */}
            <div className="flex items-baseline gap-3 pt-2 border-t border-border">
              <span className="text-3xl font-bold text-primary">{formattedPrice}</span>
              {originalPriceNum > priceNum && (
                <span className="text-sm text-muted-foreground line-through">
                  {formattedOriginalPrice}
                </span>
              )}
              <span className="ml-auto text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full">
                Bản quyền thương mại
              </span>
            </div>

            {/* Performance Metrics */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-2xl bg-surface-recessed border border-border flex items-center gap-2.5">
                <Gauge className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <div>
                  <p className="font-bold text-foreground">{asset.mobilePerfScore}/100</p>
                  <p className="text-[10px] text-muted-foreground">Điểm hiệu năng Mobile</p>
                </div>
              </div>
              <div className="p-3 rounded-2xl bg-surface-recessed border border-border flex items-center gap-2.5">
                <Zap className="w-5 h-5 text-amber-500 shrink-0" />
                <div>
                  <p className="font-bold text-foreground">{asset.interactiveSpeed}</p>
                  <p className="text-[10px] text-muted-foreground">Tốc độ tương tác</p>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                onClick={handlePurchase}
                className="w-full py-3 rounded-2xl bg-primary text-primary-foreground font-bold text-sm hover:opacity-90 transition-opacity flex items-center justify-center gap-2 shadow-md shadow-primary/25 cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Đặt mua & Thiết lập ngay — {formattedPrice}</span>
              </button>

              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <button
                  type="button"
                  onClick={handleOpenWebDemo}
                  className="py-2.5 px-3 rounded-xl border border-border-elevated bg-surface-elevated hover:bg-surface-elevated-hover font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Monitor className="w-4 h-4 text-primary" />
                  <span>Web Demo</span>
                </button>
                <button
                  type="button"
                  onClick={handleOpenMobileDemo}
                  className="py-2.5 px-3 rounded-xl border border-border-elevated bg-surface-elevated hover:bg-surface-elevated-hover font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Smartphone className="w-4 h-4 text-primary" />
                  <span>Mobile Simulator</span>
                </button>
              </div>

              <button
                type="button"
                disabled={saving}
                onClick={handleToggleSave}
                className={`w-full py-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  isSaved
                    ? "border-primary bg-badge-bg text-primary dark:text-[#ff5c8d]"
                    : "border-border-elevated bg-surface-elevated hover:bg-surface-elevated-hover text-foreground"
                }`}
              >
                <Heart className={`w-4 h-4 ${isSaved ? "fill-primary text-primary" : ""}`} />
                <span>{isSaved ? "Đã lưu trong Bộ sưu tập" : "Lưu vào Bộ sưu tập yêu thích"}</span>
              </button>
            </div>

            {/* Guarantees */}
            <div className="pt-3 border-t border-border space-y-2 text-xs text-muted-foreground">
              <p className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>Tùy biến giao diện & nội dung theo yêu cầu riêng</span>
              </p>
              <p className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>Bàn giao link hoàn thiện & hỗ trợ kỹ thuật qua Zalo</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
