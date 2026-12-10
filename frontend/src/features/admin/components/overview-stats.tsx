import { DollarSign, ShoppingBag, Boxes, Users, TrendingUp, TrendingDown } from "lucide-react";
import { DashboardData } from "@/features/admin/actions/analytics.actions";

interface OverviewStatsProps {
  kpis?: DashboardData["kpis"];
  totalTemplates?: number;
}

export function OverviewStats({ kpis, totalTemplates }: OverviewStatsProps) {
  const revenue = kpis?.revenue?.current ?? 0;
  const revGrowth = kpis?.revenue?.growthRate ?? 0;

  const orders = kpis?.newOrders?.current ?? 0;
  const completionRate = kpis?.newOrders?.completionRate ?? 0;
  const orderGrowth = kpis?.newOrders?.growthRate ?? 0;

  const totalAssets = kpis?.activeAssets?.total ?? (totalTemplates ?? 0);
  const activeCategories = kpis?.activeAssets?.activeCategories ?? 0;

  const customers = kpis?.newCustomers?.current ?? 0;
  const customerGrowth = kpis?.newCustomers?.growthRate ?? 0;

  const cards = [
    {
      title: "Tổng doanh thu",
      value: `${Math.round(revenue).toLocaleString("vi-VN")}đ`,
      growth: revGrowth,
      subtext: "so với kỳ trước",
      icon: DollarSign,
      iconBg: "bg-emerald-50 text-emerald-600 dark:bg-[#26171f] dark:border dark:border-[#3b222e] dark:text-[#f27999]",
    },
    {
      title: "Đơn hàng mới",
      value: orders.toLocaleString(),
      growth: orderGrowth,
      subtext: `${completionRate}% hoàn tất`,
      icon: ShoppingBag,
      iconBg: "bg-blue-50 text-blue-600 dark:bg-[#26171f] dark:border dark:border-[#3b222e] dark:text-[#f27999]",
    },
    {
      title: "Sản phẩm hoạt động",
      value: totalAssets.toLocaleString(),
      subtext: `${activeCategories} danh mục đang bán`,
      icon: Boxes,
      iconBg: "bg-amber-50 text-amber-600 dark:bg-[#26171f] dark:border dark:border-[#3b222e] dark:text-[#f27999]",
    },
    {
      title: "Khách hàng mới",
      value: customers.toLocaleString(),
      growth: customerGrowth,
      subtext: "so với kỳ trước",
      icon: Users,
      iconBg: "bg-rose-50 text-rose-600 dark:bg-[#26171f] dark:border dark:border-[#3b222e] dark:text-[#f27999]",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((item, idx) => {
        const Icon = item.icon;
        const isPositive = (item.growth ?? 0) >= 0;

        return (
          <div
            key={idx}
            className="p-5 rounded-2xl bg-white dark:bg-[#181216] border border-[#f3dcdb] dark:border-[#2a1d24] shadow-xs flex flex-col justify-between gap-4 transition-all hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#78716c] dark:text-[#a89fa5]">
                {item.title}
              </span>
              <div className={`p-2.5 rounded-xl ${item.iconBg}`}>
                <Icon className="w-4 h-4" />
              </div>
            </div>

            <div>
              <h3 className="text-2xl font-bold tracking-tight text-[#1c1917] dark:text-white">
                {item.value}
              </h3>

              <div className="mt-2 flex items-center gap-2 text-xs">
                {item.growth !== undefined && (
                  <span
                    className={`inline-flex items-center gap-0.5 font-bold px-1.5 py-0.5 rounded-md ${
                      isPositive
                        ? "bg-emerald-50 text-emerald-700 dark:bg-[#24191f] dark:text-[#e6dce1]"
                        : "bg-rose-50 text-rose-700 dark:bg-[#2e1621] dark:text-[#f47296]"
                    }`}
                  >
                    {isPositive ? (
                      <TrendingUp className="w-3 h-3" />
                    ) : (
                      <TrendingDown className="w-3 h-3" />
                    )}
                    {isPositive ? `+${item.growth}%` : `${item.growth}%`}
                  </span>
                )}
                <span className="text-[#a8a29e] dark:text-[#a89fa5]">{item.subtext}</span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}