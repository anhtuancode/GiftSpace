// frontend/src/features/admin/components/top-templates-card.tsx
import { Flame } from "lucide-react";

const TOP_ITEMS = [
  {
    rank: 1,
    name: "Eternal Romance V4",
    revenue: "$11,360",
    sales: "142 lượt mua",
    growth: "+24%",
    progress: 88,
  },
  {
    rank: 2,
    name: "Midnight Velvet Box",
    revenue: "$9,310",
    sales: "98 lượt mua",
    growth: "+12%",
    progress: 68,
  },
  {
    rank: 3,
    name: "Aura Cyber Voucher",
    revenue: "$6,460",
    sales: "76 lượt mua",
    growth: "+8%",
    progress: 52,
  },
  {
    rank: 4,
    name: "Noir Gala Experience",
    revenue: "$5,130",
    sales: "54 lượt mua",
    growth: "+3%",
    progress: 38,
  },
];

export function TopTemplatesCard() {
  return (
    <div className="bg-white dark:bg-[#181216] border border-[#f3dcdb] dark:border-[#2a1d25] rounded-3xl p-6 shadow-2xs space-y-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h2 className="font-serif text-xl font-bold text-[#1c1917] dark:text-white">
            Template bán chạy
          </h2>
          <span className="px-2.5 py-0.5 rounded-full bg-[#fdf2f4] dark:bg-primary/20 text-primary font-bold text-[10px] uppercase">
            TUẦN NÀY
          </span>
        </div>
        <Flame className="w-4 h-4 text-primary" />
      </div>

      <div className="space-y-3.5">
        {TOP_ITEMS.map((item) => (
          <div
            key={item.rank}
            className="p-3.5 rounded-2xl bg-[#fffafa] dark:bg-[#1f161c] border border-[#f7e6e8] dark:border-[#2d1e27] space-y-2.5"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className={`w-6 h-6 rounded-full text-[11px] font-bold flex items-center justify-center shrink-0 ${
                    item.rank === 1
                      ? "bg-primary text-white"
                      : "bg-[#fce4e8] text-primary"
                  }`}
                >
                  {item.rank}
                </span>
                <p className="text-xs font-bold text-[#1c1917] dark:text-white truncate">
                  {item.name}
                </p>
              </div>

              <span className="text-xs font-bold text-[#1c1917] dark:text-white shrink-0">
                {item.revenue}
              </span>
            </div>

            <div className="flex items-center justify-between text-[11px]">
              <span className="text-[#78716c]">{item.sales}</span>
              <span className="text-emerald-600 font-bold">↑ {item.growth}</span>
            </div>

            <div className="w-full h-1.5 rounded-full bg-[#f5e1e4] dark:bg-[#2a1d25] overflow-hidden">
              <div
                className="h-full rounded-full bg-primary transition-all duration-500"
                style={{ width: `${item.progress}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}