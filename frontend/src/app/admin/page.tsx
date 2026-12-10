"use client";

import { useState, useEffect, useCallback } from "react";
import { Plus, Loader2 } from "lucide-react";
import { OverviewStats } from "@/features/admin/components/overview-stats";
import { RecentTransactions } from "@/features/admin/components/recent-transactions";
import { TopTemplatesCard } from "@/features/admin/components/top-templates-card";
import { AssetFormModal } from "@/features/assets/components/asset-form-modal";
import {
  getDashboardAnalyticsAction,
  TimeRange,
  DashboardData,
} from "@/features/admin/actions/analytics.actions";

const TIME_RANGES: { label: string; value: TimeRange }[] = [
  { label: "Hôm nay", value: "today" },
  { label: "7 ngày qua", value: "7d" },
  { label: "Tháng này", value: "30d" },
];

export default function AdminOverviewPage() {
  const [range, setRange] = useState<TimeRange>("7d");
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  // Hàm load dữ liệu dashboard theo range
  const loadDashboard = useCallback(async (selectedRange: TimeRange) => {
    setLoading(true);
    try {
      const data = await getDashboardAnalyticsAction(selectedRange);
      if (data) {
        setDashboardData(data);
      }
    } catch (error) {
      console.error("Không thể tải dữ liệu dashboard:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  // Chạy khi vừa vào trang hoặc khi người dùng click đổi range
  useEffect(() => {
    loadDashboard(range);
  }, [range, loadDashboard]);

  return (
    <div className="space-y-7 animate-in fade-in duration-150">
      {/* 1. Header & Bộ lọc thời gian + Nút Tạo sản phẩm */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 text-[11px] font-bold tracking-wider uppercase text-primary">
            <span className="w-2 h-2 rounded-full bg-primary animate-ping" />
            <span>BÁO CÁO TRỰC TIẾP</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-bold text-[#1c1917] dark:text-white tracking-tight">
            Tổng quan
          </h1>

          <p className="text-xs text-[#78716c] dark:text-[#a89fa5] max-w-md leading-relaxed">
            Cập nhật tình hình kinh doanh thời gian thực của nền tảng GiftSpace
          </p>
        </div>

        {/* Nút lọc & nút Tạo sản phẩm */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center lg:flex-col lg:items-end gap-3">
          <div className="inline-flex items-center p-1 rounded-full bg-[#fdf2f4] dark:bg-[#140f12] border border-[#f3dcdb] dark:border-[#2a1d24]">
            {TIME_RANGES.map((item) => {
              const isActive = range === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setRange(item.value)}
                  className={`px-4 py-1.5 rounded-full text-xs transition-all cursor-pointer ${
                    isActive
                      ? "bg-white dark:bg-[#271a21] dark:border dark:border-[#3d2531] text-primary dark:text-white shadow-2xs font-bold"
                      : "text-[#78716c] dark:text-[#a89fa5] font-semibold hover:text-[#1c1917] dark:hover:text-white"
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
            className="px-5 py-2.5 rounded-full bg-primary text-white text-xs font-bold hover:opacity-90 transition-opacity inline-flex items-center gap-2 shadow-md shadow-primary/25 dark:shadow-lg dark:shadow-primary/30 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Tạo sản phẩm</span>
          </button>
        </div>
      </div>

      {loading && !dashboardData ? (
        <div className="py-24 flex flex-col items-center justify-center gap-2 text-[#78716c] dark:text-[#a89fa5]">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
          <span className="text-xs">Đang đồng bộ số liệu thống kê thời gian thực...</span>
        </div>
      ) : (
        <>
          {/* 2. 4 Thẻ thống kê KPI truyền dữ liệu thật */}
          <OverviewStats kpis={dashboardData?.kpis} />

          {/* 3. Lưới 2 Cột: Giao dịch gần đây & Template bán chạy */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7">
              <RecentTransactions transactions={dashboardData?.recentTransactions} />
            </div>
            <div className="lg:col-span-5">
              <TopTemplatesCard templates={dashboardData?.topSellingTemplates} />
            </div>
          </div>
        </>
      )}

      {/* 4. Modal Tạo sản phẩm mới */}
      <AssetFormModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSuccess={() => loadDashboard(range)}
        editingAsset={null}
      />
    </div>
  );
}