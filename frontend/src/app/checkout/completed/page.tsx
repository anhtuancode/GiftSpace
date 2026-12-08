// frontend/src/app/checkout/completed/page.tsx
"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, Home, MessageSquare, Loader2 } from "lucide-react";
import { getSystemSettingsAction } from "@/features/settings/actions/settings.actions";

function CompletedContent() {
  const searchParams = useSearchParams();
  const orderCode = searchParams.get("orderCode") || "GH-XXXX";
  const [zaloPhone, setZaloPhone] = useState("0789496755");

  useEffect(() => {
    getSystemSettingsAction().then((s) => setZaloPhone(s.zaloPhone));
  }, []);

  return (
    <div className="max-w-lg mx-auto px-4 py-16 text-center space-y-6 animate-in zoom-in-95 duration-200">
      <div className="w-16 h-16 rounded-full bg-emerald-500/10 text-emerald-600 flex items-center justify-center mx-auto border-2 border-emerald-500/30">
        <CheckCircle2 className="w-8 h-8" />
      </div>

      <div className="space-y-2">
        <h1 className="text-2xl font-bold text-[#1c1917] dark:text-white">
          Thanh toán thành công!
        </h1>
        <p className="text-xs text-[#78716c] leading-relaxed max-w-sm mx-auto">
          Hệ thống đã xác nhận thanh toán cho đơn hàng{" "}
          <strong className="font-mono text-primary text-sm font-bold">#{orderCode}</strong>.
          Admin đang tiến hành thiết lập và sẽ bàn giao link sản phẩm qua Zalo của bạn.
        </p>
      </div>

      <div className="p-4 rounded-2xl bg-white dark:bg-[#181216] border border-[#f3dcdb] dark:border-[#2a1d25] shadow-xs text-xs space-y-2.5 text-left">
        <div className="flex justify-between py-1 border-b border-[#f3dcdb] dark:border-[#2a1d25]">
          <span className="text-[#78716c]">Trạng thái đơn:</span>
          <span className="font-bold text-emerald-600">Đã thanh toán (Đang xử lý)</span>
        </div>
        <div className="flex justify-between py-1">
          <span className="text-[#78716c]">Thời gian bàn giao dự kiến:</span>
          <span className="font-semibold text-[#1c1917] dark:text-white">Trong vòng 15 – 30 phút</span>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-3">
        <Link
          href="/"
          className="w-full sm:w-auto px-6 py-2.5 rounded-xl border border-[#f3dcdb] dark:border-[#2a1d25] font-semibold text-xs text-[#575053] dark:text-neutral-300 hover:bg-[#fffafa] dark:hover:bg-[#1f161c] transition-colors inline-flex items-center justify-center gap-1.5"
        >
          <Home className="w-3.5 h-3.5" />
          <span>Về trang chủ</span>
        </Link>

        <a
          href={`https://zalo.me/${zaloPhone}`}
          target="_blank"
          rel="noreferrer"
          className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-primary text-white font-bold text-xs hover:opacity-90 transition-opacity inline-flex items-center justify-center gap-1.5 shadow-sm"
        >
          <MessageSquare className="w-3.5 h-3.5" />
          <span>Nhắn Zalo xác nhận</span>
        </a>
      </div>
    </div>
  );
}

export default function CheckoutCompletedPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[50vh] flex items-center justify-center text-xs text-[#78716c]">
          <Loader2 className="w-6 h-6 animate-spin text-primary mr-2" />
          <span>Đang tải thông tin hoàn tất...</span>
        </div>
      }
    >
      <CompletedContent />
    </Suspense>
  );
}