// frontend/src/app/checkout/payment/[orderCode]/page.tsx
"use client";

import { use, useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  Loader2,
  Copy,
  CheckCircle2,
  PhoneCall,
  Clock,
  Check,
} from "lucide-react";
import {
  getVietQRAction,
  checkOrderStatusAction,
  VietQRResponse,
} from "@/features/payment/actions/payment.actions";
import { useToast } from "@/features/common/store/use-toast";

export default function CheckoutPaymentPage({
  params,
}: {
  params: Promise<{ orderCode: string }>;
}) {
  const router = useRouter();
  const { orderCode } = use(params);
  const { showToast } = useToast();

  const [paymentData, setPaymentData] = useState<VietQRResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const pollingRef = useRef<NodeJS.Timeout | null>(null);

  // 1. Lấy dữ liệu VietQR từ Backend
  useEffect(() => {
    let isMounted = true;
    (async () => {
      setLoading(true);
      const data = await getVietQRAction(orderCode);
      if (isMounted) {
        if (!data) {
          showToast("Không tìm thấy thông tin đơn hàng.", "error");
          router.push("/");
          return;
        }
        setPaymentData(data);
        setLoading(false);
      }
    })();

    return () => {
      isMounted = false;
    };
  }, [orderCode, router, showToast]);

  // 2. Polling kiểm tra trạng thái mỗi 2.5s -> tự chuyển hướng sang /order-tracking/[orderCode] sau 1.5s
  useEffect(() => {
    if (!paymentData) return;

    pollingRef.current = setInterval(async () => {
      const statusRes = await checkOrderStatusAction(orderCode);
      if (statusRes?.isPaid) {
        if (pollingRef.current) clearInterval(pollingRef.current);
        showToast("Thanh toán thành công! Đang chuyển hướng theo dõi đơn hàng...", "success");
        setTimeout(() => {
          router.push(`/order-tracking/${orderCode}`);
        }, 1500);
      }
    }, 2500);

    return () => {
      if (pollingRef.current) clearInterval(pollingRef.current);
    };
  }, [paymentData, orderCode, router, showToast]);

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(label);
    showToast(`Đã sao chép ${label}!`, "success");
    setTimeout(() => setCopiedField(null), 2000);
  };

  if (loading || !paymentData) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-3 text-xs text-[#78716c]">
        <Loader2 className="w-7 h-7 animate-spin text-primary" />
        <span>Đang khởi tạo mã thanh toán VietQR...</span>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto px-4 py-12 space-y-6 animate-in fade-in duration-200">
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 text-amber-600 border border-amber-500/20 text-[11px] font-bold">
          <Clock className="w-3.5 h-3.5 animate-spin" />
          <span>ĐANG CHỜ THANH TOÁN</span>
        </div>
        <h1 className="text-2xl font-bold text-[#1c1917] dark:text-white">
          Quét mã thanh toán VietQR
        </h1>
        <p className="text-xs text-[#78716c]">
          Mã đơn: <strong className="font-mono text-primary font-bold">{paymentData.orderCode}</strong> • {paymentData.assetTitle}
        </p>
      </div>

      <div className="bg-white dark:bg-[#181216] border border-[#f3dcdb] dark:border-[#2a1d25] rounded-3xl p-6 shadow-xs space-y-5 text-xs">
        {/* Khung mã QR động PayOS */}
        <div className="flex flex-col items-center justify-center p-5 rounded-2xl bg-[#fffafa] dark:bg-[#1f161c] border border-[#f3dcdb] dark:border-[#2a1d25]">
          <img
            src={paymentData.qrDataUrl || paymentData.qrImageUrl}
            alt="VietQR PayOS Chuyển khoản"
            className="w-60 h-auto rounded-xl shadow-xs bg-white p-2"
          />
          <span className="text-[11px] text-[#78716c] mt-3">
            Hệ thống tự động phát hiện chuyển khoản qua PayOS theo thời gian thực (2.5s)
          </span>
          {paymentData.checkoutUrl && (
            <a
              href={paymentData.checkoutUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-2.5 px-4 py-1.5 rounded-full bg-primary/10 text-primary font-bold text-[11px] hover:bg-primary/20 transition-colors"
            >
              Mở cổng thanh toán PayOS dự phòng ↗
            </a>
          )}
        </div>

        {/* Thông tin chuyển khoản */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between p-3 rounded-xl bg-[#fffafa] dark:bg-[#1f161c] border border-[#f3dcdb] dark:border-[#2a1d25]">
            <span className="text-[#78716c]">Ngân hàng:</span>
            <strong className="font-bold text-[#1c1917] dark:text-white">
              {paymentData.bankInfo.bankId}
            </strong>
          </div>

          <div className="flex items-center justify-between p-3 rounded-xl bg-[#fffafa] dark:bg-[#1f161c] border border-[#f3dcdb] dark:border-[#2a1d25]">
            <span className="text-[#78716c]">Số tài khoản:</span>
            <div className="flex items-center gap-2">
              <strong className="font-mono font-bold text-sm">
                {paymentData.bankInfo.accountNumber}
              </strong>
              <button
                type="button"
                onClick={() => handleCopy(paymentData.bankInfo.accountNumber, "Số tài khoản")}
                className="text-primary hover:underline cursor-pointer"
              >
                {copiedField === "Số tài khoản" ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between p-3 rounded-xl bg-[#fffafa] dark:bg-[#1f161c] border border-[#f3dcdb] dark:border-[#2a1d25]">
            <span className="text-[#78716c]">Số tiền thanh toán:</span>
            <div className="text-right">
              <strong className="font-mono font-bold text-base text-primary block">
                {(paymentData.amountVnd ?? Math.round((paymentData.amountUsd ?? paymentData.amount) * 25000)).toLocaleString("vi-VN")} VNĐ
              </strong>
              <span className="text-[11px] text-[#78716c] font-mono">
                (${(paymentData.amountUsd ?? paymentData.amount).toFixed(2)} USD)
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between p-3 rounded-xl bg-[#fffafa] dark:bg-[#1f161c] border border-[#f3dcdb] dark:border-[#2a1d25]">
            <div>
              <span className="text-[#78716c] block">Nội dung chuyển khoản:</span>
              <span className="text-[10px] text-amber-600 font-medium">(Bắt buộc điền đúng)</span>
            </div>
            <div className="flex items-center gap-2">
              <strong className="font-mono font-bold text-primary bg-primary/10 px-2 py-0.5 rounded text-sm">
                {paymentData.transferContent}
              </strong>
              <button
                type="button"
                onClick={() => handleCopy(paymentData.transferContent, "Nội dung")}
                className="text-primary hover:underline cursor-pointer"
              >
                {copiedField === "Nội dung" ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          </div>
        </div>

        <a
          href={`https://zalo.me/${paymentData.zaloPhone || paymentData.bankInfo.accountNumber}`}
          target="_blank"
          rel="noreferrer"
          className="w-full py-2.5 rounded-xl border border-blue-500/30 bg-blue-500/10 text-blue-600 font-bold flex items-center justify-center gap-2 hover:bg-blue-500/20 transition-colors"
        >
          <PhoneCall className="w-3.5 h-3.5" />
          <span>Hỗ trợ kỹ thuật qua Zalo</span>
        </a>
      </div>
    </div>
  );
}