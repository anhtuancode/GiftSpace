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
  Download,
} from "lucide-react";
import {
  getVietQRAction,
  checkOrderStatusAction,
  VietQRResponse,
} from "@/features/payment/actions/payment.actions";
import { resolveBankDisplayName } from "@/features/payment/utils/bank-bins";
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

  // 1. Lấy dữ liệu mã QR thanh toán
  useEffect(() => {
    let isMounted = true;
    (async () => {
      setLoading(true);
      const data = await getVietQRAction(orderCode);
      if (isMounted) {
        if (!data) {
          showToast("Không tìm thấy phiên thanh toán hợp lệ.", "error");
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

  // 2. Polling kiểm tra trạng thái thanh toán -> chuyển hướng sang /order-tracking/[orderCode]
  useEffect(() => {
    if (!paymentData) return;

    pollingRef.current = setInterval(async () => {
      const statusRes = await checkOrderStatusAction(orderCode);
      if (statusRes?.isPaid) {
        if (pollingRef.current) clearInterval(pollingRef.current);
        showToast("Thanh toán thành công! Đang chuyển sang trang theo dõi đơn hàng...", "success");
        setTimeout(() => {
          router.push(`/order-tracking/${orderCode}`);
        }, 1500);
      } else if (statusRes?.isExpired) {
        if (pollingRef.current) clearInterval(pollingRef.current);
        showToast("Mã VietQR đã hết hạn hoặc bị hủy. Đang quay về trang thanh toán...", "error");
        router.push("/checkout");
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

  const qrImageUrl = paymentData.qrDataUrl || paymentData.qrImageUrl;
  const amountVnd = Math.round(paymentData.amountVnd ?? paymentData.amount);
  const bankLabel = resolveBankDisplayName(
    paymentData.bankInfo.bin || paymentData.bankInfo.bankId,
  );

  const handleDownloadQr = () => {
    if (!qrImageUrl) return;
    const link = document.createElement("a");
    link.href = qrImageUrl;
    link.download = `GiftSpace-VietQR-${paymentData.orderCode}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast("Đã tải ảnh mã QR về máy!", "success");
  };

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
          Mã đơn: <strong className="font-mono text-primary font-bold">{paymentData.orderCode}</strong> •{" "}
          {paymentData.assetTitle}
        </p>
      </div>

      <div className="bg-white dark:bg-[#181216] border border-[#f3dcdb] dark:border-[#2a1d25] rounded-3xl p-6 shadow-xs space-y-5 text-xs">
        {/* Khung mã QR */}
        <div className="flex flex-col items-center justify-center p-5 rounded-2xl bg-[#fffafa] dark:bg-[#1f161c] border border-[#f3dcdb] dark:border-[#2a1d25] space-y-3">
          <img
            src={qrImageUrl}
            alt="VietQR Chuyển khoản"
            className="w-60 h-auto rounded-xl shadow-xs bg-white p-2.5 border border-[#f3dcdb]"
          />
          <button
            type="button"
            onClick={handleDownloadQr}
            className="px-4 py-2 rounded-xl bg-white dark:bg-[#181216] border border-[#f3dcdb] dark:border-[#2a1d25] text-xs font-semibold hover:border-primary/40 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-primary" />
            <span>Tải ảnh mã QR</span>
          </button>
          <span className="text-[11px] text-[#78716c]">
            Mở ứng dụng ngân hàng bất kỳ để quét mã VietQR bên trên
          </span>
        </div>

        {/* Thông tin chuyển khoản */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between p-3 rounded-xl bg-[#fffafa] dark:bg-[#1f161c] border border-[#f3dcdb] dark:border-[#2a1d25]">
            <span className="text-[#78716c]">Ngân hàng:</span>
            <strong className="font-bold text-[#1c1917] dark:text-white">{bankLabel}</strong>
          </div>

          <div className="flex items-center justify-between p-3 rounded-xl bg-[#fffafa] dark:bg-[#1f161c] border border-[#f3dcdb] dark:border-[#2a1d25]">
            <span className="text-[#78716c]">Chủ tài khoản:</span>
            <strong className="font-bold flex items-center gap-1 text-[#1c1917] dark:text-white">
              <span>{paymentData.bankInfo.accountName}</span>
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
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
                onClick={() => handleCopy(paymentData.bankInfo.accountNumber, "số tài khoản")}
                className="text-primary hover:underline cursor-pointer"
              >
                {copiedField === "số tài khoản" ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between p-3 rounded-xl bg-[#fffafa] dark:bg-[#1f161c] border border-[#f3dcdb] dark:border-[#2a1d25]">
            <span className="text-[#78716c]">Số tiền thanh toán:</span>
            <div className="flex items-center gap-2">
              <strong className="font-mono font-bold text-base text-primary">
                {amountVnd.toLocaleString("vi-VN")} VNĐ
              </strong>
              <button
                type="button"
                onClick={() => handleCopy(String(amountVnd), "số tiền")}
                className="text-primary hover:underline cursor-pointer"
              >
                {copiedField === "số tiền" ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between p-3 rounded-xl bg-[#fffafa] dark:bg-[#1f161c] border border-[#f3dcdb] dark:border-[#2a1d25]">
            <span className="text-[#78716c]">Nội dung chuyển khoản:</span>
            <div className="flex items-center gap-2">
              <strong className="font-mono font-bold text-primary bg-primary/10 px-2 py-0.5 rounded text-sm">
                {paymentData.transferContent}
              </strong>
              <button
                type="button"
                onClick={() => handleCopy(paymentData.transferContent, "nội dung chuyển khoản")}
                className="text-primary hover:underline cursor-pointer"
              >
                {copiedField === "nội dung chuyển khoản" ? (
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
