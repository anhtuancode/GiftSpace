// frontend/src/app/order-tracking/[orderCode]/page.tsx
"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import {
  Loader2,
  CheckCircle2,
  Clock,
  ExternalLink,
  MessageSquare,
  Home,
  Layers,
  ArrowRight,
} from "lucide-react";
import {
  getPublicOrderByCodeAction,
  PublicOrderDetail
} from "@/features/orders/actions/order-admin.actions";
import { getSystemSettingsAction } from "@/features/settings/actions/settings.actions";

const STEPS = [
  { key: "NEW_REQUEST", title: "Khởi tạo giao dịch", desc: "Chờ thanh toán VietQR" },
  { key: "CONTACTED", title: "Đã thanh toán", desc: "Đã xác nhận chuyển khoản" },
  { key: "IN_PROGRESS", title: "Đang thiết lập", desc: "Đang cài đặt & tối ưu mã nguồn" },
  { key: "COMPLETED", title: "Hoàn tất & Bàn giao", desc: "Đã xuất bản link hoàn thiện" },
];

export default function OrderTrackingPage({
  params,
}: {
  params: Promise<{ orderCode: string }>;
}) {
  const { orderCode } = use(params);
  const [order, setOrder] = useState<PublicOrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [zaloPhone, setZaloPhone] = useState("0789496755");

  useEffect(() => {
    let isMounted = true;
    (async () => {
      setLoading(true);
      const [data, settings] = await Promise.all([
        getPublicOrderByCodeAction(orderCode),
        getSystemSettingsAction(),
      ]);
      if (isMounted) {
        setOrder(data);
        setZaloPhone(settings.zaloPhone);
        setLoading(false);
      }
    })();
    return () => {
      isMounted = false;
    };
  }, [orderCode]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-2 text-xs text-muted-foreground">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
        <span>Đang kiểm tra tiến độ đơn hàng...</span>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4 text-xs">
        <h1 className="text-lg font-bold text-foreground">Không tìm thấy đơn hàng</h1>
        <p className="text-muted-foreground">Mã đơn #{orderCode} không tồn tại hoặc đã bị xóa khỏi hệ thống.</p>
        <Link href="/" className="inline-block px-4 py-2 rounded-xl bg-primary text-primary-foreground font-bold">
          Về trang chủ
        </Link>
      </div>
    );
  }

  const getStepIndex = (status: string) => {
    switch (status) {
      case "NEW_REQUEST": return 0;
      case "CONTACTED": return 1;
      case "IN_PROGRESS": return 2;
      case "COMPLETED": return 3;
      default: return 0;
    }
  };

  const currentStep = getStepIndex(order.status);

  return (
    <div className="min-h-screen text-foreground py-12 px-4">
      <div className="max-w-2xl mx-auto space-y-8 animate-in fade-in duration-150">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-badge-bg border border-badge-border text-badge-text text-[11px] font-bold">
            <Layers className="w-3.5 h-3.5 text-primary" />
            <span>THEO DÕI TIẾN ĐỘ DỊCH VỤ</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Đơn hàng #{order.orderCode}</h1>
          <p className="text-xs text-muted-foreground">
            Khách hàng: <strong className="text-foreground">{order.customerName}</strong> • {order.asset?.title}
          </p>
        </div>

        {/* Thanh tiến trình 4 bước */}
        <div className="bg-surface border border-border rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
          <div className="grid grid-cols-4 gap-2 relative">
            {STEPS.map((step, idx) => {
              const isPassed = idx <= currentStep;
              const isCurrent = idx === currentStep;

              return (
                <div key={step.key} className="flex flex-col items-center text-center space-y-2">
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                      isPassed
                        ? "bg-primary text-primary-foreground shadow-sm shadow-primary/30"
                        : "bg-surface-recessed text-muted-foreground border border-border"
                    }`}
                  >
                    {idx < currentStep ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
                  </div>
                  <div>
                    <p className={`text-xs font-bold ${isCurrent ? "text-primary" : "text-foreground"}`}>
                      {step.title}
                    </p>
                    <p className="text-[10px] text-muted-foreground hidden sm:block mt-0.5">{step.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Hộp Bàn giao kết quả (Nếu đã hoàn thành & có link) */}
          {order.status === "CANCELLED" ? (
            <div className="p-5 rounded-2xl bg-red-500/10 border border-red-500/25 space-y-2 text-xs">
              <p className="font-bold text-red-700 dark:text-red-400">
                Phiên thanh toán / đơn hàng đã bị hủy hoặc hết hạn
              </p>
              <p className="text-red-600 dark:text-red-300">
                Mã QR hết hạn 15 phút hoặc giao dịch đã đóng. Bạn có thể quay lại trang chủ để đặt lại bất kỳ lúc nào.
              </p>
            </div>
          ) : order.resultUrl ? (
            <div className="p-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 space-y-3">
              <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-300 font-bold text-sm">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                <span>Website / Template của bạn đã sẵn sàng!</span>
              </div>
              <p className="text-xs text-emerald-700 dark:text-emerald-300">
                Admin đã hoàn tất thiết lập. Bạn có thể truy cập ngay đường dẫn bàn giao dưới đây:
              </p>
              <a
                href={order.resultUrl}
                target="_blank"
                rel="noreferrer"
                className="w-full py-3 rounded-xl bg-emerald-600 text-white font-bold text-xs hover:bg-emerald-700 transition-colors flex items-center justify-center gap-2 shadow-xs"
              >
                <span>Truy cập sản phẩm hoàn thiện</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          ) : (
            <div className="p-4 rounded-2xl bg-surface-recessed border border-border flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Clock className="w-4 h-4 text-primary animate-spin" />
                <span>Admin đang thực hiện cài đặt. Link bàn giao sẽ xuất hiện tại đây khi hoàn tất.</span>
              </div>
            </div>
          )}

          {/* Ghi chú Admin nếu có (lọc bỏ log kỹ thuật nội bộ) */}
          {(() => {
            const visibleNote = (order.adminNote || "")
              .split(/\r?\n/)
              .filter(
                (line) =>
                  !line.trim().startsWith("[PayOS") &&
                  !line.trim().startsWith("[Hệ thống]") &&
                  !line.trim().startsWith("[Khách hàng]"),
              )
              .join("\n")
              .trim();
            if (!visibleNote) return null;
            return (
              <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-900 dark:text-amber-300">
                📌 <strong>Cập nhật từ Admin:</strong> {visibleNote}
              </div>
            );
          })()}
        </div>

        {/* Nút hành động phụ */}
        <div className="flex items-center justify-center gap-3">
          <Link
            href="/"
            className="px-5 py-2.5 rounded-xl border border-border-elevated bg-surface-elevated text-xs font-semibold text-muted-foreground hover:text-foreground hover:bg-surface-elevated-hover transition-colors inline-flex items-center gap-1.5"
          >
            <Home className="w-3.5 h-3.5" />
            <span>Về trang chủ</span>
          </Link>

          <a
            href={`https://zalo.me/${zaloPhone}`}
            target="_blank"
            rel="noreferrer"
            className="px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 inline-flex items-center gap-1.5 shadow-xs"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Hỗ trợ qua Zalo</span>
          </a>
        </div>
      </div>
    </div>
  );
}