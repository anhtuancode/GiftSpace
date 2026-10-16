// frontend/src/features/admin/components/overview-stats.tsx
import {
  Wallet,
  ShoppingBag,
  Shapes,
  UserPlus,
  TrendingUp,
  CheckCircle2,
  Layers,
  Globe,
} from "lucide-react";

export function OverviewStats({ totalTemplates = 46 }: { totalTemplates?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      {/* 1. Doanh thu tuần */}
      <div className="bg-white dark:bg-[#181216] border border-[#f3dcdb] dark:border-[#2a1d25] rounded-3xl p-5 shadow-2xs flex flex-col justify-between space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold tracking-wider uppercase text-[#78716c]">
            DOANH THU TUẦN
          </span>
          <div className="w-9 h-9 rounded-full bg-[#fdf2f4] dark:bg-primary/15 text-primary flex items-center justify-center">
            <Wallet className="w-4 h-4" />
          </div>
        </div>

        <div className="font-serif text-3xl font-bold text-[#1c1917] dark:text-white tracking-tight">
          $38,450<span className="text-lg font-normal">.00</span>
        </div>

        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-[#fdf2f4] dark:bg-[#21161c] text-[11px]">
          <span className="text-emerald-600 font-bold flex items-center gap-1">
            <TrendingUp className="w-3 h-3" /> +14.2%
          </span>
          <span className="text-[#78716c] leading-tight">so với tuần trước</span>
        </div>
      </div>

      {/* 2. Đơn hàng mới */}
      <div className="bg-white dark:bg-[#181216] border border-[#f3dcdb] dark:border-[#2a1d25] rounded-3xl p-5 shadow-2xs flex flex-col justify-between space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold tracking-wider uppercase text-[#78716c]">
            ĐƠN HÀNG MỚI
          </span>
          <div className="w-9 h-9 rounded-full bg-[#fdf2f4] dark:bg-primary/15 text-primary flex items-center justify-center">
            <ShoppingBag className="w-4 h-4" />
          </div>
        </div>

        <div className="font-serif text-3xl font-bold text-[#1c1917] dark:text-white tracking-tight">
          284 <span className="text-xl font-normal">đơn</span>
        </div>

        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-[#fdf2f4] dark:bg-[#21161c] text-[11px]">
          <span className="text-emerald-600 font-bold flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" /> +8.5%
          </span>
          <span className="text-[#78716c] leading-tight">tỷ lệ hoàn tất 99%</span>
        </div>
      </div>

      {/* 3. Sản phẩm đang bán */}
      <div className="bg-white dark:bg-[#181216] border border-[#f3dcdb] dark:border-[#2a1d25] rounded-3xl p-5 shadow-2xs flex flex-col justify-between space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold tracking-wider uppercase text-[#78716c]">
            SẢN PHẨM ĐANG BÁN
          </span>
          <div className="w-9 h-9 rounded-full bg-[#fdf2f4] dark:bg-primary/15 text-primary flex items-center justify-center">
            <Shapes className="w-4 h-4" />
          </div>
        </div>

        <div className="font-serif text-3xl font-bold text-[#1c1917] dark:text-white tracking-tight">
          {totalTemplates} <span className="text-xl font-normal">templates</span>
        </div>

        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-[#fdf2f4] dark:bg-[#21161c] text-[11px]">
          <Layers className="w-3.5 h-3.5 text-primary shrink-0" />
          <span className="text-[#575053] dark:text-neutral-300 font-medium leading-tight">
            4 bộ sưu tập hoạt động
          </span>
        </div>
      </div>

      {/* 4. Khách hàng mới */}
      <div className="bg-white dark:bg-[#181216] border border-[#f3dcdb] dark:border-[#2a1d25] rounded-3xl p-5 shadow-2xs flex flex-col justify-between space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold tracking-wider uppercase text-[#78716c]">
            KHÁCH HÀNG MỚI
          </span>
          <div className="w-9 h-9 rounded-full bg-[#fdf2f4] dark:bg-primary/15 text-primary flex items-center justify-center">
            <UserPlus className="w-4 h-4" />
          </div>
        </div>

        <div className="font-serif text-3xl font-bold text-[#1c1917] dark:text-white tracking-tight">
          1,820
        </div>

        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-[#fdf2f4] dark:bg-[#21161c] text-[11px]">
          <span className="text-emerald-600 font-bold flex items-center gap-1">
            <Globe className="w-3 h-3" /> +19.0%
          </span>
          <span className="text-[#78716c] leading-tight">người mua toàn cầu</span>
        </div>
      </div>
    </div>
  );
}