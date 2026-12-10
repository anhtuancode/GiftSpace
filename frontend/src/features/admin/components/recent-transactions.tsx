import { ArrowUpRight, ReceiptText } from "lucide-react";
import { DashboardData } from "@/features/admin/actions/analytics.actions";

interface RecentTransactionsProps {
  transactions?: DashboardData["recentTransactions"];
}

export function RecentTransactions({ transactions = [] }: RecentTransactionsProps) {
  const getStatusBadge = (status: string, label: string) => {
    switch (status) {
      case "COMPLETED":
        return (
          <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 dark:bg-[#221a1f] dark:text-[#e6dce1] border border-emerald-200/50 dark:border-[#362930]">
            {label}
          </span>
        );
      case "CANCELLED":
        return (
          <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-rose-50 text-rose-700 dark:bg-[#2e1621] dark:text-[#f47296] border border-rose-200/50 dark:border-[#532336]">
            {label}
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 dark:bg-[#2c1721] dark:text-[#f47296] border border-amber-200/50 dark:border-[#4d2436]">
            {label}
          </span>
        );
    }
  };

  return (
    <div className="p-6 rounded-2xl bg-white dark:bg-[#181216] border border-[#f3dcdb] dark:border-[#2a1d24] shadow-xs">
      <div className="flex items-center justify-between pb-4 border-b border-[#f5f5f4] dark:border-[#2a1d24]">
        <div>
          <h2 className="text-base font-bold text-[#1c1917] dark:text-white">
            Giao dịch gần đây
          </h2>
          <p className="text-xs text-[#78716c] dark:text-[#a89fa5] mt-0.5">
            Các đơn hàng phát sinh trong thời gian thực
          </p>
        </div>
        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#fdf2f4] dark:bg-[#24181f] dark:border dark:border-[#38232e] text-primary dark:text-[#e9a3b6]">
          {transactions.length} đơn gần nhất
        </span>
      </div>

      <div className="divide-y divide-[#f5f5f4] dark:divide-[#2a1d24]">
        {transactions.length === 0 ? (
          <div className="py-12 flex flex-col items-center justify-center text-center gap-2 text-[#a8a29e] dark:text-[#a89fa5]">
            <ReceiptText className="w-8 h-8 stroke-1" />
            <p className="text-xs">Chưa có giao dịch nào được ghi nhận.</p>
          </div>
        ) : (
          transactions.map((tx) => (
            <div
              key={tx.id}
              className="py-3.5 flex items-center justify-between gap-4 transition-colors hover:bg-[#fafaf9]/60 dark:hover:bg-[#1f161c] -mx-2 px-2 rounded-xl"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-full bg-primary/10 dark:bg-[#26171f] dark:border dark:border-[#3b222e] text-primary dark:text-[#f27999] font-bold text-xs flex items-center justify-center shrink-0">
                  {tx.initials}
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-xs font-bold text-[#1c1917] dark:text-white truncate">
                      {tx.name}
                    </p>
                    <span className="text-[10px] text-[#a8a29e] dark:text-[#a89fa5] font-mono">
                      #{tx.code}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#78716c] dark:text-[#a89fa5] truncate mt-0.5">
                    {tx.product}
                  </p>
                </div>
              </div>

              <div className="text-right shrink-0 flex items-center gap-3">
                <div>
                  <p className="text-xs font-bold text-[#1c1917] dark:text-white">
                    {tx.amount}
                  </p>
                  <div className="mt-1">{getStatusBadge(tx.status, tx.statusLabel)}</div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}