// frontend/src/features/admin/components/recent-transactions.tsx
import Link from "next/link";
import { ArrowRight } from "lucide-react";

const TRANSACTIONS = [
  {
    initials: "VN",
    name: "Vũ Minh Nhật",
    code: "#GS-8841",
    product: "Minimalist Wedding Invite • Monolith",
    amount: "$140.00",
    status: "COMPLETED",
    statusLabel: "Hoàn tất",
  },
  {
    initials: "TN",
    name: "Nguyễn Thảo Nhi",
    code: "#GS-8840",
    product: "Interactive Birthday Box 3D",
    amount: "$95.00",
    status: "COMPLETED",
    statusLabel: "Hoàn tất",
  },
  {
    initials: "ĐA",
    name: "Trần Đức Anh",
    code: "#GS-8839",
    product: "Ceremony RSVP Premium Pass",
    amount: "$210.00",
    status: "PROCESSING",
    statusLabel: "Đang xử lý",
  },
  {
    initials: "HQ",
    name: "Lê Hoàng Quân",
    code: "#GS-8838",
    product: "Corporate Gala Voucher Experience",
    amount: "$350.00",
    status: "COMPLETED",
    statusLabel: "Hoàn tất",
  },
  {
    initials: "PC",
    name: "Phạm Phương Chi",
    code: "#GS-8837",
    product: "Nocturne Atelier Digital Postcard",
    amount: "$75.00",
    status: "PROCESSING",
    statusLabel: "Đang xử lý",
  },
];

export function RecentTransactions() {
  return (
    <div className="bg-white dark:bg-[#181216] border border-[#f3dcdb] dark:border-[#2a1d25] rounded-3xl p-6 shadow-2xs space-y-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <h2 className="font-serif text-xl font-bold text-[#1c1917] dark:text-white">
            Giao dịch gần đây
          </h2>
          <span className="px-2.5 py-0.5 rounded-full bg-[#fdf2f4] dark:bg-primary/20 text-primary font-bold text-[10px] uppercase">
            5 MỚI NHẤT
          </span>
        </div>

        <Link
          href="/admin/orders"
          className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline"
        >
          <span>Xem tất cả</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="space-y-3">
        {TRANSACTIONS.map((tx) => {
          const isCompleted = tx.status === "COMPLETED";

          return (
            <div
              key={tx.code}
              className="flex items-center justify-between gap-4 p-3.5 rounded-2xl bg-[#fffafa] dark:bg-[#1f161c] border border-[#f7e6e8] dark:border-[#2d1e27] hover:border-primary/30 transition-colors"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${
                    isCompleted
                      ? "bg-[#fce4e8] text-primary"
                      : "bg-[#f3e5e8] text-[#78716c]"
                  }`}
                >
                  {tx.initials}
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-xs font-bold text-[#1c1917] dark:text-white truncate">
                      {tx.name}
                    </p>
                    <span className="text-[11px] font-mono text-[#9a8c90]">
                      {tx.code}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#78716c] truncate mt-0.5">
                    {tx.product}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <span className="text-xs font-bold text-[#1c1917] dark:text-white">
                  {tx.amount}
                </span>
                <span
                  className={`px-3 py-1 rounded-full text-[10px] font-bold ${
                    isCompleted
                      ? "bg-[#fce4e8] text-primary"
                      : "bg-[#f5e8ea] text-[#78716c]"
                  }`}
                >
                  {tx.statusLabel}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}