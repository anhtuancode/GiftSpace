// frontend/src/components/admin/admin-status-footer.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { RotateCw } from "lucide-react";

export function AdminStatusFooter() {
  const router = useRouter();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = () => {
    setIsRefreshing(true);
    router.refresh();
    setTimeout(() => {
      setIsRefreshing(false);
    }, 800);
  };

  return (
    <footer className="mt-8 px-5 py-3 rounded-2xl bg-white dark:bg-[#161014] border border-[#f3dcdb] dark:border-[#2a1d24] flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-[#78716c] dark:text-[#a89fa5] shadow-2xs">
      <div className="flex items-center gap-2.5 flex-wrap justify-center sm:justify-start">
        <span className="w-2 h-2 rounded-full bg-emerald-500 dark:bg-[#f47296] animate-pulse" />
        <strong className="text-[#1c1917] dark:text-white font-semibold">
          Hệ thống vận hành bình thường
        </strong>
        <span>•</span>
        <span>CDN Sync 99.9%</span>
        <span>•</span>
        <span>Đồng bộ thời gian thực</span>
      </div>

      <div className="flex items-center gap-4">
        <span className="text-[#9a8c90]">GiftSpace Engine v2.4</span>
        <button
          type="button"
          onClick={handleRefresh}
          className="inline-flex items-center gap-1.5 text-primary font-semibold hover:underline cursor-pointer transition-opacity active:opacity-70"
          title="Tải lại trang"
        >
          <RotateCw className={`w-3 h-3 ${isRefreshing ? "animate-spin" : ""}`} />
          <span>Làm mới</span>
        </button>
      </div>
    </footer>
  );
}