// frontend/src/app/admin/page.tsx
"use client";

import { useState, useEffect, useCallback } from "react";
import { Plus } from "lucide-react";
import { OverviewStats } from "@/features/admin/components/overview-stats";
import { RecentTransactions } from "@/features/admin/components/recent-transactions";
import { TopTemplatesCard } from "@/features/admin/components/top-templates-card";
import { fetchAssets } from "@/features/assets/api/get-assets";
import { AssetFormModal } from "@/features/assets/components/asset-form-modal";

type TimeRange = "today" | "7d" | "30d";

const TIME_RANGES: { label: string; value: TimeRange }[] = [
  { label: "Hôm nay", value: "today" },
  { label: "7 ngày qua", value: "7d" },
  { label: "Tháng này", value: "30d" },
];

export default function AdminOverviewPage() {
  const [range, setRange] = useState<TimeRange>("7d");
  const [totalTemplates, setTotalTemplates] = useState<number>(46);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState<boolean>(false);

  const loadStats = useCallback(async () => {
    try {
      const data = await fetchAssets({ includeHidden: false, limit: 1 });
      if (typeof data?.meta?.total === "number" && data.meta.total > 0) {
        setTotalTemplates(data.meta.total);
      }
    } catch (error) {
      console.error("Không thể tải thống kê:", error);
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  return (
    <div className="space-y-7">
      {/* 1. Header & Bộ lọc thời gian + Nút Tạo sản phẩm */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 text-[11px] font-bold tracking-wider uppercase text-primary">
            <span className="w-2 h-2 rounded-full bg-primary animate-ping" />
            <span>BÁO CÁO TRỰC TIẾP</span>
          </div>

          <h1 className="font-serif text-4xl font-bold text-[#1c1917] dark:text-white tracking-tight">
            Tổng quan
          </h1>

          <p className="text-xs text-[#78716c] max-w-md leading-relaxed">
            Cập nhật tình hình kinh doanh thời gian thực của nền tảng GiftSpace
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center lg:flex-col lg:items-end gap-3">
          <div className="inline-flex items-center p-1 rounded-full bg-[#fdf2f4] dark:bg-[#1c1419] border border-[#f3dcdb] dark:border-[#2a1d25]">
            {TIME_RANGES.map((item) => {
              const isActive = range === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setRange(item.value)}
                  className={`px-4 py-1.5 rounded-full text-xs transition-all cursor-pointer ${
                    isActive
                      ? "bg-white dark:bg-[#2a1d25] text-primary shadow-2xs font-bold"
                      : "text-[#78716c] font-semibold hover:text-[#1c1917] dark:hover:text-white"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setIsCreateModalOpen(true)}
            className="px-5 py-2.5 rounded-full bg-primary text-white text-xs font-bold hover:opacity-90 transition-opacity inline-flex items-center gap-2 shadow-md shadow-primary/25 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Tạo sản phẩm</span>
          </button>
        </div>
      </div>

      {/* 2. 4 Thẻ thống kê KPI */}
      <OverviewStats totalTemplates={totalTemplates} />

      {/* 3. Lưới 2 Cột: Giao dịch gần đây & Template bán chạy */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7">
          <RecentTransactions />
        </div>
        <div className="lg:col-span-5">
          <TopTemplatesCard />
        </div>
      </div>

      {/* 4. Modal Tạo sản phẩm mới */}
      <AssetFormModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSuccess={loadStats}
        editingAsset={null}
      />
    </div>
  );
}