import { Flame, Sparkles } from "lucide-react";
import { DashboardData } from "@/features/admin/actions/analytics.actions";

interface TopTemplatesCardProps {
  templates?: DashboardData["topSellingTemplates"];
}

export function TopTemplatesCard({ templates = [] }: TopTemplatesCardProps) {
  return (
    <div className="p-6 rounded-2xl bg-white dark:bg-[#181216] border border-[#f3dcdb] dark:border-[#2a1d25] shadow-xs">
      <div className="flex items-center justify-between pb-4 border-b border-[#f5f5f4] dark:border-[#2a1d25]">
        <div>
          <h2 className="text-base font-bold text-[#1c1917] dark:text-white flex items-center gap-2">
            Top bán chạy
            <Flame className="w-4 h-4 text-orange-500 fill-orange-500" />
          </h2>
          <p className="text-xs text-[#78716c] dark:text-[#a89fa5] mt-0.5">
            Sản phẩm có lượt mua nhiều nhất
          </p>
        </div>
        <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-orange-50 dark:bg-[#24181f] dark:border dark:border-[#38232e] text-orange-600 dark:text-[#e9a3b6] text-[11px]">
          Xếp hạng
        </span>
      </div>

      <div className="divide-y divide-[#f5f5f4] dark:divide-[#2a1d25] mt-2">
        {templates.length === 0 ? (
          <div className="py-12 flex flex-col items-center justify-center text-center gap-2 text-[#a8a29e] dark:text-[#a89fa5]">
            <Sparkles className="w-8 h-8 stroke-1" />
            <p className="text-xs">Chưa có sản phẩm nào có lượt mua.</p>
          </div>
        ) : (
          templates.map((tpl) => (
            <div key={tpl.id} className="py-3.5 space-y-2">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center shrink-0 ${
                      tpl.rank === 1
                        ? "bg-amber-100 text-amber-800 dark:bg-[#2b1922] dark:border dark:border-[#452635] dark:text-[#f47296]"
                        : tpl.rank === 2
                        ? "bg-slate-100 text-slate-700 dark:bg-[#22191e] dark:border dark:border-[#32232b] dark:text-[#d8cdd2]"
                        : "bg-[#f5f5f4] text-[#78716c] dark:bg-[#22191e] dark:text-[#a89fa5]"
                    }`}
                  >
                    {tpl.rank}
                  </span>
                  <p className="text-xs font-bold text-[#1c1917] dark:text-white truncate">
                    {tpl.name}
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-xs font-bold text-[#1c1917] dark:text-white">
                    {tpl.revenue}
                  </span>
                  <span
                    className={`block text-[10px] font-semibold ${
                      tpl.growth?.startsWith("-")
                        ? "text-red-500 dark:text-[#f47296]"
                        : "text-emerald-600 dark:text-[#e6dce1]"
                    }`}
                  >
                    {tpl.growth}
                  </span>
                </div>
              </div>

              {/* Progress bar mức độ chiếm tỷ trọng doanh số */}
              <div className="flex items-center gap-2">
                <div className="flex-1 h-1.5 rounded-full bg-[#f5f5f4] dark:bg-[#241b21] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-primary transition-all duration-500"
                    style={{ width: `${Math.min(100, Math.max(5, tpl.progress))}%` }}
                  />
                </div>
                <span className="text-[10px] font-medium text-[#a8a29e] dark:text-[#a89fa5] shrink-0">
                  {tpl.sales}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}