 // frontend/src/components/admin/admin-status-bar.tsx
"use client";

import { RotateCw } from "lucide-react";

export function AdminStatusBar() {
  return (
    <footer className="mt-10 px-5 py-3 rounded-2xl bg-white dark:bg-[#181216] border border-[#f3dcdb] dark:border-[#2a1d25] flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-[#78716c] dark:text-[#a89fa5] shadow-2xs">
      <div className="flex items-center gap-2.5 flex-wrap">
        <span className="w-2 h-2 rounded-full bg-emerald-500" />
        <strong className="text-[#1c1917] dark:text-white font-semibold">
          Hệ thống vận hành bình thường
        </strong>
        <span>•</span>
        <span>CDN Sync 99.9%</span>
        <span>•</span>
        <span>Đồng bộ 2 phút trước</span>
      </div>

      <div className="flex items-center gap-4">
        <span className="text-[#9a8c90]">GiftSpace Engine v2.4</span>
        <button
          onClick={() => window.location.reload()}
          className="inline-flex items-center gap-1 text-primary font-semibold hover:underline cursor-pointer"
        >
          <RotateCw className="w-3 h-3" />
          <span>Làm mới</span>
        </button>
      </div>
    </footer>
  );
}