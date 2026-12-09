// frontend/src/features/profile/components/saved-assets-section.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Heart, ShoppingBag, Bookmark, Loader2 } from "lucide-react";
import { toggleSaveAssetAction } from "@/features/profile/actions/profile.actions";
import { useToast } from "@/features/common/store/use-toast";

export interface SavedAssetItem {
  id: string;
  slug: string;
  title: string;
  category: string;
  thumbnailUrl: string;
  price: number;
  originalPrice?: number;
  savedAt?: string;
}

export function SavedAssetsSection({
  initialAssets,
}: {
  initialAssets: SavedAssetItem[];
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const [items, setItems] = useState<SavedAssetItem[]>(initialAssets);
  const [removingId, setRemovingId] = useState<string | null>(null);

  const handleUnsave = async (id: string) => {
    setRemovingId(id);
    const res = await toggleSaveAssetAction(id);
    setRemovingId(null);

    if (!res.success) {
      showToast(res.message || "Không thể bỏ lưu sản phẩm.", "error");
      return;
    }

    setItems((prev) => prev.filter((item) => item.id !== id));
    showToast("Đã bỏ lưu khỏi Bộ sưu tập.", "success");
    router.refresh();
  };

  if (items.length === 0) {
    return (
      <div className="bg-white dark:bg-[#181216] border border-border dark:border-[#2a1d25] rounded-3xl p-12 text-center space-y-3">
        <Bookmark className="w-10 h-10 mx-auto text-primary/40" />
        <h3 className="text-sm font-bold text-foreground">
          Bộ sưu tập của bạn đang trống
        </h3>
        <p className="text-xs text-muted-foreground max-w-sm mx-auto">
          Hãy bấm biểu tượng trái tim trên các mẫu thiết kế bạn yêu thích để lưu lại và xem nhanh tại đây.
        </p>
        <Link
          href="/"
          className="inline-block mt-2 px-5 py-2 rounded-full bg-primary text-primary-foreground text-xs font-bold hover:opacity-90"
        >
          Khám phá mẫu thiết kế
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {items.map((item) => (
        <div
          key={item.id}
          className="bg-white dark:bg-[#181216] border border-border dark:border-[#2a1d25] rounded-2xl overflow-hidden flex flex-col shadow-2xs hover:border-primary/40 transition-colors"
        >
          <div className="relative aspect-[16/9] bg-muted overflow-hidden">
            <Link href={`/assets/${item.slug}`} className="block w-full h-full">
              <img
                src={item.thumbnailUrl}
                alt={item.title}
                className="w-full h-full object-cover object-top hover:scale-105 transition-transform duration-300"
              />
            </Link>
            <button
              type="button"
              disabled={removingId === item.id}
              onClick={() => handleUnsave(item.id)}
              title="Bỏ lưu"
              className="absolute top-3 left-3 w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center shadow-sm hover:opacity-90 cursor-pointer disabled:opacity-50"
            >
              {removingId === item.id ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Heart className="w-4 h-4 fill-white" />
              )}
            </button>
            <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-black/70 text-white text-xs font-bold">
              {Math.round(Number(item.price || 0)).toLocaleString("vi-VN")}đ
            </span>
          </div>

          <div className="p-4 flex-1 flex flex-col justify-between gap-3">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-primary">
                {item.category}
              </span>
              <Link
                href={`/assets/${item.slug}`}
                className="font-bold text-sm text-foreground hover:text-primary line-clamp-1 block mt-0.5"
              >
                {item.title}
              </Link>
            </div>

            <div className="flex items-center gap-2">
              <Link
                href={`/assets/${item.slug}`}
                className="flex-1 py-2 rounded-xl border border-border text-center text-xs font-semibold hover:bg-surface-hover transition-colors"
              >
                Xem chi tiết
              </Link>
              <Link
                href={`/checkout?slug=${item.slug}`}
                className="flex-1 py-2 rounded-xl bg-primary text-primary-foreground text-center text-xs font-bold hover:opacity-90 inline-flex items-center justify-center gap-1.5"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>Mua ngay</span>
              </Link>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
