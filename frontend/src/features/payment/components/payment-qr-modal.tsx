// frontend/src/features/payment/components/payment-qr-modal.tsx
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  Home,
  Loader2,
  MessageSquare,
  QrCode,
  Sparkles,
  X,
} from "lucide-react";
import { VietQRResponse } from "../actions/payment.actions";
import { resolveBankDisplayName } from "../utils/bank-bins";
import { useToast } from "@/features/common/store/use-toast";

interface PaymentQrModalProps {
  isOpen: boolean;
  paymentData: VietQRResponse | null;
  orderCode: string;
  assetTitle: string;
  zaloPhone: string;
  isPaid: boolean;
  cancelling?: boolean;
  onCancel: () => void;
}

export function PaymentQrModal({
  isOpen,
  paymentData,
  orderCode,
  assetTitle,
  zaloPhone,
  isPaid,
  cancelling = false,
  onCancel,
}: PaymentQrModalProps) {
  const { showToast } = useToast();
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState<number>(15 * 60);

  useEffect(() => {
    if (!isOpen || !paymentData || isPaid) return;

    const computeRemaining = () => {
      if (paymentData.expiredAt) {
        const diff = Math.floor(paymentData.expiredAt - Date.now() / 1000);
        return Math.max(0, diff);
      }
      return 15 * 60;
    };

    setSecondsLeft(computeRemaining());

    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [isOpen, paymentData, isPaid]);

  if (!isOpen || !paymentData) return null;

  const amountVnd = Math.round(paymentData.amountVnd ?? paymentData.amount ?? 0);
  const qrImageUrl = paymentData.qrDataUrl || paymentData.qrImageUrl || "";
  const bankLabel = resolveBankDisplayName(
    paymentData.bankInfo?.bin || paymentData.bankInfo?.bankId,
  );
  const transferMemo = paymentData.transferContent || orderCode;

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");

  const handleCopy = (value: string, fieldKey: string, label: string) => {
    navigator.clipboard.writeText(value);
    setCopiedField(fieldKey);
    showToast(`Đã sao chép ${label}!`, "success");
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleDownloadQr = () => {
    if (!qrImageUrl) return;
    const link = document.createElement("a");
    link.href = qrImageUrl;
    link.download = `GiftSpace-VietQR-${orderCode}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast("Đã tải ảnh mã QR về máy!", "success");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/70 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl max-h-[92vh] bg-surface border border-border-elevated rounded-3xl shadow-2xl overflow-hidden flex flex-col text-foreground animate-in zoom-in-95 duration-200">
        {/* Header Popup */}
        <div className="flex items-center justify-between gap-3 px-6 py-4 border-b border-border bg-surface">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-2xl bg-badge-bg border border-badge-border text-primary flex items-center justify-center shrink-0">
              <QrCode className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-sm sm:text-base truncate">
                {isPaid ? "Thanh toán hoàn tất" : "Quét mã để thanh toán"}
              </h3>
              <p className="text-[11px] text-muted-foreground truncate">
                Mã đơn <span className="font-mono font-bold text-primary">#{orderCode}</span> •{" "}
                {assetTitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {!isPaid && (
              <div
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold font-mono border ${
                  secondsLeft <= 120
                    ? "bg-red-500/10 dark:bg-[#2e1621] text-red-600 dark:text-[#ff5c8d] border-red-500/30 dark:border-[#592338]"
                    : "bg-amber-500/10 dark:bg-badge-bg text-amber-700 dark:text-badge-text border-amber-500/20 dark:border-badge-border"
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                <span>
                  {mins}:{secs}
                </span>
              </div>
            )}

            {!isPaid && (
              <button
                type="button"
                disabled={cancelling}
                onClick={onCancel}
                className="p-2 rounded-xl border border-border-elevated bg-surface-elevated hover:bg-surface-elevated-hover text-muted-foreground hover:text-foreground transition-colors cursor-pointer disabled:opacity-50"
                title="Đóng & chỉnh sửa thông tin"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Body Popup */}
        <div className="flex-1 overflow-y-auto p-6">
          {isPaid ? (
            <div className="py-6 text-center space-y-5 animate-in zoom-in-95 duration-200">
              <div className="w-16 h-16 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto border border-emerald-500/25">
                <CheckCircle2 className="w-8 h-8" />
              </div>

              <div className="space-y-1.5">
                <h4 className="text-xl font-bold">Thanh toán thành công!</h4>
                <p className="text-xs text-muted-foreground max-w-md mx-auto leading-relaxed">
                  Đơn hàng{" "}
                  <strong className="font-mono text-primary font-bold">#{orderCode}</strong> đã được
                  xác nhận. Hệ thống đang chuyển bạn sang trang theo dõi tiến độ bàn giao...
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-2">
                <Link
                  href={`/order-tracking/${orderCode}`}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-xs font-bold hover:opacity-90 transition-opacity inline-flex items-center justify-center gap-1.5 shadow-sm shadow-primary/20"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Theo dõi tiến độ &amp; Nhận link</span>
                </Link>

                <a
                  href={`https://zalo.me/${zaloPhone}`}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 transition-colors inline-flex items-center justify-center gap-1.5"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Nhắn Zalo Admin</span>
                </a>

                <Link
                  href="/"
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-border text-muted-foreground text-xs font-semibold hover:text-foreground hover:bg-surface-hover transition-colors inline-flex items-center justify-center gap-1.5"
                >
                  <Home className="w-3.5 h-3.5" />
                  <span>Trang chủ</span>
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              {/* CỘT TRÁI: MÃ QR LỚN Ở GIỮA */}
              <div className="md:col-span-5 flex flex-col items-center justify-center p-4 rounded-2xl bg-surface-recessed border border-border space-y-3">
                <div className="bg-white p-3 rounded-2xl border border-border shadow-2xs">
                  <img
                    src={qrImageUrl}
                    alt={`Mã VietQR đơn ${orderCode}`}
                    className="w-52 h-52 sm:w-56 sm:h-56 object-contain"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleDownloadQr}
                  className="w-full py-2 px-3 rounded-xl bg-surface-elevated border border-border-elevated hover:border-primary/40 hover:bg-surface-elevated-hover text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 text-primary" />
                  <span>Tải ảnh mã QR</span>
                </button>

                <div className="inline-flex items-center gap-2 text-[11px] font-medium text-muted-foreground">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 dark:bg-primary animate-pulse" />
                  <span>Đang chờ nhận chuyển khoản...</span>
                </div>
              </div>

              {/* CỘT PHẢI: THÔNG TIN CHUYỂN KHOẢN CHI TIẾT */}
              <div className="md:col-span-7 space-y-3 text-xs">
                {/* Số tiền */}
                <div className="p-3.5 rounded-2xl bg-badge-bg border border-badge-border flex items-center justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">
                      Số tiền thanh toán
                    </span>
                    <strong className="text-xl sm:text-2xl font-bold text-primary font-mono">
                      {amountVnd.toLocaleString("vi-VN")} VNĐ
                    </strong>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy(String(amountVnd), "amount", "số tiền")}
                    className="px-2.5 py-1.5 rounded-xl bg-surface-elevated border border-border-elevated hover:bg-surface-elevated-hover text-[11px] font-semibold text-primary dark:text-badge-text flex items-center gap-1 cursor-pointer shrink-0 transition-colors"
                  >
                    {copiedField === "amount" ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{copiedField === "amount" ? "Đã chép" : "Sao chép"}</span>
                  </button>
                </div>

                {/* Ngân hàng thụ hưởng */}
                <div className="p-3 rounded-xl bg-surface-recessed border border-border flex items-center justify-between gap-2">
                  <span className="text-muted-foreground">Ngân hàng</span>
                  <strong className="font-bold text-right">{bankLabel}</strong>
                </div>

                {/* Chủ tài khoản */}
                <div className="p-3 rounded-xl bg-surface-recessed border border-border flex items-center justify-between gap-2">
                  <span className="text-muted-foreground">Chủ tài khoản</span>
                  <strong className="font-bold flex items-center gap-1 text-right">
                    <span>{paymentData.bankInfo.accountName}</span>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  </strong>
                </div>

                {/* Số tài khoản */}
                <div className="p-3 rounded-xl bg-surface-recessed border border-border flex items-center justify-between gap-2">
                  <span className="text-muted-foreground">Số tài khoản</span>
                  <div className="flex items-center gap-2">
                    <strong className="font-mono font-bold text-sm">
                      {paymentData.bankInfo.accountNumber}
                    </strong>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopy(paymentData.bankInfo.accountNumber, "account", "số tài khoản")
                      }
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline cursor-pointer"
                    >
                      {copiedField === "account" ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>{copiedField === "account" ? "Đã chép" : "Sao chép"}</span>
                    </button>
                  </div>
                </div>

                {/* Nội dung chuyển khoản */}
                <div className="p-3 rounded-xl bg-surface-recessed border border-border flex items-center justify-between gap-2">
                  <span className="text-muted-foreground shrink-0">Nội dung CK</span>
                  <div className="flex items-center gap-2 min-w-0">
                    <strong className="font-mono font-bold text-primary dark:text-[#ff5c8d] bg-badge-bg border border-badge-border px-2 py-0.5 rounded truncate">
                      {transferMemo}
                    </strong>
                    <button
                      type="button"
                      onClick={() => handleCopy(transferMemo, "memo", "nội dung chuyển khoản")}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline cursor-pointer shrink-0"
                    >
                      {copiedField === "memo" ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>{copiedField === "memo" ? "Đã chép" : "Sao chép"}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Popup (chỉ hiện khi đang chờ thanh toán) */}
        {!isPaid && (
          <div className="px-6 py-3.5 border-t border-border bg-surface flex flex-col sm:flex-row items-center justify-between gap-2.5 text-xs">
            <button
              type="button"
              disabled={cancelling}
              onClick={onCancel}
              className="w-full sm:w-auto px-4 py-2 rounded-xl border border-border-elevated bg-surface-elevated hover:bg-surface-elevated-hover font-semibold text-muted-foreground hover:text-foreground transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {cancelling && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>Hủy &amp; Quay lại chỉnh sửa</span>
            </button>

            <a
              href={`https://zalo.me/${zaloPhone}`}
              target="_blank"
              rel="noreferrer"
              className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Cần hỗ trợ? Nhắn Zalo</span>
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
