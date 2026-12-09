// frontend/src/app/checkout/page.tsx
"use client";

import { Suspense, useState, useEffect, useRef, FormEvent } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import {
  Lock,
  Download,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  Copy,
  Check,
  QrCode,
  CreditCard,
  Wallet,
  AtSign,
  User,
  Phone,
  Loader2,
  Clock,
  Home,
  MessageSquare,
} from "lucide-react";
import { fetchAssets, AssetItem } from "@/features/assets/api/get-assets";
import {
  createOrderAction,
  cancelPendingOrderAction,
  OrderItem,
} from "@/features/orders/actions/order-admin.actions";
import {
  getVietQRResultAction,
  checkOrderStatusAction,
  VietQRResponse,
} from "@/features/payment/actions/payment.actions";
import { getCurrentUser } from "@/features/auth/actions/get-current-user";
import {
  getSystemSettingsAction,
  SystemSettings,
} from "@/features/settings/actions/settings.actions";
import {
  validateCouponAction,
  ValidateCouponResult,
} from "@/features/coupons/actions/coupon-admin.actions";
import { useToast } from "@/features/common/store/use-toast";

const FALLBACK_SETTINGS: SystemSettings = {
  brandName: "GiftSpace",
  zaloPhone: "0789496755",
  contactEmail: "lead1122@giftspace.vn",
  siteDomain: "https://giftspace.vn",
  bankId: "MB",
  bankAccountNo: "0987654321",
  bankAccountName: "NGUYEN TUAN",
  usdToVndRate: 25000,
};

function CheckoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const slug = searchParams.get("slug");
  const { showToast } = useToast();

  const [asset, setAsset] = useState<AssetItem | null>(null);
  const [loadingAsset, setLoadingAsset] = useState(true);
  const [settings, setSettings] = useState<SystemSettings>(FALLBACK_SETTINGS);

  // Form states
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [agreeTerms, setAgreeTerms] = useState(true);
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<ValidateCouponResult | null>(null);
  const [validatingCoupon, setValidatingCoupon] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<"vietqr" | "card" | "crypto">("vietqr");

  // State thanh toán & Polling
  const [submitting, setSubmitting] = useState(false);
  const [generatingQr, setGeneratingQr] = useState(false);
  const [qrError, setQrError] = useState<string | null>(null);
  const [createdOrder, setCreatedOrder] = useState<OrderItem | null>(null);
  const [paymentData, setPaymentData] = useState<VietQRResponse | null>(null);
  const [isPaid, setIsPaid] = useState(false);

  // Copy states
  const [copiedAccount, setCopiedAccount] = useState(false);
  const [copiedMemo, setCopiedMemo] = useState(false);

  const pollingRef = useRef<NodeJS.Timeout | null>(null);

  // 1. LẤY SẢN PHẨM: Đọc trực tiếp từ fetchAssets và log ra để kiểm tra
  useEffect(() => {
    let isMounted = true;
    async function loadProduct() {
      setLoadingAsset(true);
      try {
        const res: any = await fetchAssets({ limit: 100 });
        const list: AssetItem[] = Array.isArray(res?.items)
          ? res.items
          : Array.isArray(res?.data?.items)
            ? res.data.items
            : Array.isArray(res)
              ? res
              : [];

        if (isMounted) {
          if (slug) {
            const found = list.find((item) => item.slug === slug || item.id === slug);
            setAsset(found || list[0] || null);
          } else {
            setAsset(list[0] || null);
          }
        }
      } catch (error) {
        console.error("Lỗi tải sản phẩm checkout:", error);
      } finally {
        if (isMounted) setLoadingAsset(false);
      }
    }

    loadProduct();
    getSystemSettingsAction().then((data) => {
      if (isMounted) setSettings(data);
    });
    getCurrentUser().then((user) => {
      if (isMounted && user) {
        setCustomerEmail((prev) => prev || user.email || "");
        setCustomerName((prev) => prev || user.name || "");
        setCustomerPhone((prev) => prev || user.phone || "");
      }
    });
    return () => {
      isMounted = false;
    };
  }, [slug]);

  // 2. Polling kiểm tra trạng thái thanh toán mỗi 2.5 giây -> Tự động chuyển hướng sau 1.5s khi PayOS báo đã nhận tiền
  useEffect(() => {
    if (!createdOrder?.orderCode || isPaid) return;

    pollingRef.current = setInterval(async () => {
      const res = await checkOrderStatusAction(createdOrder.orderCode);
      if (res?.isPaid) {
        setIsPaid(true);
        if (pollingRef.current) clearInterval(pollingRef.current);
        showToast("Thanh toán thành công! Đang chuyển sang trang theo dõi đơn hàng...", "success");
        setTimeout(() => {
          router.push(`/order-tracking/${createdOrder.orderCode}`);
        }, 1500);
      } else if (res?.isExpired) {
        if (pollingRef.current) clearInterval(pollingRef.current);
        setCreatedOrder(null);
        setPaymentData(null);
        setQrError(null);
        showToast("Mã VietQR đã hết hạn hoặc bị hủy. Vui lòng tạo lại mã mới.", "error");
      }
    }, 2500);

    return () => {
      if (pollingRef.current) clearInterval(pollingRef.current);
    };
  }, [createdOrder?.orderCode, isPaid, router, showToast]);

  // Hàm khởi tạo / thử lại mã QR PayOS cho phiên chờ thanh toán
  const generatePayOSQr = async (orderCode: string) => {
    setGeneratingQr(true);
    setQrError(null);
    const qrRes = await getVietQRResultAction(orderCode);
    setGeneratingQr(false);

    if (qrRes.success && qrRes.data) {
      setPaymentData(qrRes.data);
      showToast("Đã khởi tạo mã VietQR động PayOS thành công!", "success");
    } else {
      const msg =
        qrRes.message ||
        "Không thể khởi tạo mã QR PayOS. Vui lòng thử lại hoặc liên hệ Zalo.";
      setQrError(msg);
      showToast(msg, "error");
    }
  };

  // Hủy phiên chờ quét QR hiện tại để quay lại sửa thông tin / mã giảm giá
  const handleCancelPendingSession = async () => {
    if (!createdOrder) return;
    if (pollingRef.current) clearInterval(pollingRef.current);
    await cancelPendingOrderAction(createdOrder.orderCode);
    setCreatedOrder(null);
    setPaymentData(null);
    setQrError(null);
    showToast("Đã hủy mã QR chờ thanh toán. Bạn có thể chỉnh sửa thông tin và tạo lại.", "success");
  };

  // 3. Xử lý tạo phiên thanh toán & gọi PayOS tạo QR động
  const handleCreateOrder = async (e: FormEvent) => {
    e.preventDefault();

    if (!asset) {
      showToast("Không tìm thấy thông tin sản phẩm.", "error");
      return;
    }
    if (!customerEmail || !customerName || !customerPhone) {
      showToast("Vui lòng điền đầy đủ thông tin nhận sản phẩm.", "error");
      return;
    }
    if (!agreeTerms) {
      showToast("Bạn cần đồng ý với điều khoản dịch vụ để tiếp tục.", "error");
      return;
    }

    setSubmitting(true);
    setQrError(null);
    const res = await createOrderAction({
      assetId: asset.id,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      customerEmail: customerEmail.trim(),
      couponCode: couponCode.trim() || undefined,
      paymentMethod: "VIETQR",
    });

    if (!res.success || !res.data) {
      setSubmitting(false);
      showToast(res.message || "Khởi tạo thanh toán thất bại.", "error");
      return;
    }

    setCreatedOrder(res.data);
    showToast("Đang khởi tạo mã VietQR động từ cổng PayOS...", "success");
    await generatePayOSQr(res.data.orderCode);
    setSubmitting(false);
  };

  const handleCopyAccount = (acc: string) => {
    navigator.clipboard.writeText(acc.replace(/\s+/g, ""));
    setCopiedAccount(true);
    showToast("Đã sao chép số tài khoản!", "success");
    setTimeout(() => setCopiedAccount(false), 2000);
  };

  const handleCopyMemo = (memo: string) => {
    navigator.clipboard.writeText(memo);
    setCopiedMemo(true);
    showToast("Đã sao chép nội dung chuyển khoản!", "success");
    setTimeout(() => setCopiedMemo(false), 2000);
  };

  const handleApplyCoupon = async () => {
    if (!asset) return;
    if (!couponCode.trim()) {
      setAppliedCoupon(null);
      showToast("Vui lòng nhập mã giảm giá.", "error");
      return;
    }
    setValidatingCoupon(true);
    const res = await validateCouponAction(couponCode.trim(), asset.id);
    setValidatingCoupon(false);

    if (!res.success || !res.data) {
      setAppliedCoupon(null);
      showToast(res.message || "Mã giảm giá không hợp lệ.", "error");
      return;
    }

    setAppliedCoupon(res.data);
    setCouponCode(res.data.code);
    showToast(
      `Đã áp dụng mã ${res.data.code} (-${Math.round(res.data.discountAmount).toLocaleString("vi-VN")}đ)!`,
      "success",
    );
  };

  // Tính toán giá tiền VNĐ trực tiếp
  const originalPriceVnd = Math.round(Number(asset?.price ?? asset?.basePrice ?? 590000));
  const discountVnd = Math.round(appliedCoupon?.discountAmount ?? 0);
  const priceVnd = paymentData?.amountVnd ?? Math.max(0, originalPriceVnd - discountVnd);
  const formattedOriginalVnd = `${originalPriceVnd.toLocaleString("vi-VN")}đ`;
  const formattedVnd = `${priceVnd.toLocaleString("vi-VN")} VNĐ`;

  // Cấu hình mã QR động PayOS (chỉ render ảnh QR sau khi khởi tạo giao dịch PayOS)
  const currentMemo = paymentData?.transferContent || createdOrder?.orderCode || `GiftSpace ${asset?.slug || "ORDER"}`;
  const qrImageUrl = paymentData?.qrDataUrl || paymentData?.qrImageUrl || "";

  if (loadingAsset) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 text-xs text-[#78716c]">
        <Loader2 className="w-7 h-7 animate-spin text-primary" />
        <span>Đang kết nối kho dữ liệu sản phẩm...</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fff9f9] text-[#1c1917] py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#f3dcdb] pb-6">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs text-[#78716c]">
              <Link href="/" className="hover:text-primary transition-colors">Digital Assets Hub</Link>
              <span>›</span>
              <span className="truncate max-w-[200px] sm:max-w-xs font-medium">
                {asset?.title || "Sản phẩm mẫu"}
              </span>
              <span>›</span>
              <span className="text-primary font-medium">Thanh toán an toàn</span>
            </div>

            <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border border-primary/20 bg-primary/5 text-primary text-[10px] font-bold tracking-wider uppercase">
              XÁC THỰC GIAO DỊCH & BẢN QUYỀN
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1c1917]">
              Thanh toán
            </h1>
          </div>
        </div>

        {/* Khung 2 Cột */}
        <form onSubmit={handleCreateOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* CỘT TRÁI (7 COLS): Form + VietQR */}
          <div className="lg:col-span-7 space-y-6">
            {/* Box 1: Thông tin người mua */}
            <div className="bg-white border border-[#f3dcdb] rounded-3xl p-6 sm:p-7 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold">1</span>
                  <h2 className="text-base font-bold text-[#1c1917]">Thông tin nhận sản phẩm & Giấy phép</h2>
                </div>
                <span className="text-[10px] font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-md uppercase">BẮT BUỘC</span>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#1c1917]">Email nhận sản phẩm *</label>
                <div className="relative">
                  <AtSign className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#78716c]" />
                  <input
                    type="email"
                    required
                    disabled={!!createdOrder}
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="email@example.com"
                    className="w-full pl-9 pr-4 py-2.5 text-xs rounded-xl bg-[#fff5f5] border border-primary/20 focus:outline-none focus:border-primary text-[#1c1917] disabled:opacity-60"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#1c1917]">Họ và tên người sở hữu *</label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#78716c]" />
                    <input
                      type="text"
                      required
                      disabled={!!createdOrder}
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Nguyễn Văn A"
                      className="w-full pl-9 pr-4 py-2.5 text-xs rounded-xl bg-[#fff5f5] border border-primary/20 focus:outline-none focus:border-primary text-[#1c1917] disabled:opacity-60"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#1c1917]">Số điện thoại (Zalo) *</label>
                  <div className="relative">
                    <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#78716c]" />
                    <input
                      type="tel"
                      required
                      disabled={!!createdOrder}
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="0987654321"
                      className="w-full pl-9 pr-4 py-2.5 text-xs rounded-xl bg-[#fff5f5] border border-primary/20 focus:outline-none focus:border-primary text-[#1c1917] disabled:opacity-60"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Box 2: Phương thức thanh toán & Mã QR hiển thị trực tiếp */}
            <div className="bg-white border border-[#f3dcdb] rounded-3xl p-6 sm:p-7 shadow-xs space-y-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold">2</span>
                  <h2 className="text-base font-bold text-[#1c1917]">Phương thức thanh toán</h2>
                </div>
              </div>

              {/* Tabs */}
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setPaymentMethod("vietqr")}
                  className={`py-2.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${paymentMethod === "vietqr"
                      ? "bg-primary text-white shadow-sm shadow-primary/20"
                      : "border border-[#f3dcdb] bg-white text-[#78716c] hover:bg-[#fff5f5]"
                    }`}
                >
                  <QrCode className="w-4 h-4" />
                  <span>VietQR / MoMo</span>
                </button>

                <button
                  type="button"
                  disabled
                  title="Sắp ra mắt (Coming Soon)"
                  className="relative py-2.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 border border-[#f3dcdb] bg-[#faf5f5] text-[#a8a29e] opacity-70 cursor-not-allowed"
                >
                  <CreditCard className="w-4 h-4" />
                  <span>Thẻ Quốc tế</span>
                  <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-amber-500/15 text-amber-700">
                    Sắp ra mắt
                  </span>
                </button>

                <button
                  type="button"
                  disabled
                  title="Sắp ra mắt (Coming Soon)"
                  className="relative py-2.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 border border-[#f3dcdb] bg-[#faf5f5] text-[#a8a29e] opacity-70 cursor-not-allowed"
                >
                  <Wallet className="w-4 h-4" />
                  <span>PayPal / Crypto</span>
                  <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-amber-500/15 text-amber-700">
                    Sắp ra mắt
                  </span>
                </button>
              </div>

              {/* Hiển thị QR VietQR */}
              {paymentMethod === "vietqr" && (
                <div className="p-5 rounded-2xl bg-[#fff5f5] border border-primary/20 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                  <div className="md:col-span-5 flex flex-col items-center justify-center bg-white p-4 rounded-2xl border border-[#f3dcdb] shadow-2xs">
                    {generatingQr ? (
                      <div className="w-44 h-44 flex flex-col items-center justify-center text-center gap-2 text-[#78716c] px-2">
                        <Loader2 className="w-8 h-8 animate-spin text-primary" />
                        <span className="text-[11px] font-medium">
                          Đang khởi tạo mã VietQR động PayOS...
                        </span>
                      </div>
                    ) : qrImageUrl ? (
                      <>
                        <div className="w-44 h-44 relative flex items-center justify-center">
                          <img
                            src={qrImageUrl}
                            alt="VietQR PayOS Chuyển khoản"
                            className="w-full h-full object-contain rounded-lg"
                          />
                        </div>
                        <span className="text-[10px] text-[#78716c] font-medium text-center mt-2">
                          Mã VietQR động PayOS • Tự động xác nhận
                        </span>
                        {paymentData?.checkoutUrl && (
                          <a
                            href={paymentData.checkoutUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="mt-2 text-[11px] font-bold text-primary hover:underline"
                          >
                            Mở trang thanh toán PayOS ↗
                          </a>
                        )}
                      </>
                    ) : qrError && createdOrder ? (
                      <div className="w-44 min-h-44 flex flex-col items-center justify-center text-center gap-2.5 text-red-600 px-2 py-2">
                        <span className="text-[11px] leading-snug font-medium">
                          {qrError}
                        </span>
                        <button
                          type="button"
                          onClick={() => generatePayOSQr(createdOrder.orderCode)}
                          className="px-3 py-1.5 rounded-xl bg-primary text-white text-[11px] font-bold hover:opacity-90 cursor-pointer"
                        >
                          Thử tạo lại mã QR
                        </button>
                      </div>
                    ) : (
                      <div className="w-44 h-44 flex flex-col items-center justify-center text-center gap-2 text-[#78716c] px-2">
                        <QrCode className="w-10 h-10 text-primary/40" />
                        <span className="text-[11px] leading-snug">
                          Điền thông tin &amp; bấm <strong>Xác nhận</strong> để tạo mã VietQR động PayOS
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="md:col-span-7 space-y-3 text-xs">
                    {paymentData ? (
                      <>
                        <div>
                          <span className="text-[#78716c] text-[11px]">NGÂN HÀNG THỤ HƯỞNG (PAYOS)</span>
                          <p className="font-bold text-[#1c1917] text-sm">
                            {paymentData.bankInfo.bankId}
                          </p>
                        </div>

                        <div>
                          <span className="text-[#78716c] text-[11px]">SỐ TÀI KHOẢN</span>
                          <div className="flex items-center justify-between p-2 rounded-xl bg-white border border-[#f3dcdb] mt-0.5">
                            <span className="font-mono font-bold text-sm text-[#1c1917]">
                              {paymentData.bankInfo.accountNumber}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleCopyAccount(paymentData.bankInfo.accountNumber)}
                              className="flex items-center gap-1 text-[11px] font-semibold text-primary hover:opacity-80 cursor-pointer"
                            >
                              {copiedAccount ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                              <span>{copiedAccount ? "Đã chép" : "Sao chép"}</span>
                            </button>
                          </div>
                        </div>

                        <div>
                          <span className="text-[#78716c] text-[11px]">CHỦ TÀI KHOẢN</span>
                          <p className="font-bold text-[#1c1917] text-sm flex items-center gap-1.5">
                            <span>{paymentData.bankInfo.accountName}</span>
                            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          </p>
                        </div>

                        <div>
                          <span className="text-[#78716c] text-[11px]">NỘI DUNG CHUYỂN KHOẢN</span>
                          <div className="flex items-center justify-between p-2 rounded-xl bg-white border border-[#f3dcdb] mt-0.5">
                            <span className="font-mono font-bold text-xs text-primary truncate max-w-[180px]">
                              {currentMemo}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleCopyMemo(currentMemo)}
                              className="flex items-center gap-1 text-[11px] font-semibold text-primary hover:opacity-80 cursor-pointer shrink-0"
                            >
                              {copiedMemo ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                              <span>{copiedMemo ? "Đã chép" : "Sao chép"}</span>
                            </button>
                          </div>
                        </div>
                      </>
                    ) : (
                      <div className="p-4 rounded-2xl bg-white border border-[#f3dcdb] space-y-2">
                        <p className="font-bold text-[#1c1917] text-xs flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span>Thanh toán VietQR tự động 100% qua PayOS</span>
                        </p>
                        <p className="text-[11px] text-[#78716c] leading-relaxed">
                          Sau khi bấm <strong>Thanh toán ngay</strong>, hệ thống sẽ cấp mã QR và số tài khoản định danh từ PayOS (hiệu lực 15 phút). Ngay khi chuyển khoản, đơn hàng tự động kích hoạt sau vài giây.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Điều khoản & Nút Submit */}
            <div className="space-y-4">
              <label className="flex items-start gap-2.5 cursor-pointer text-xs">
                <input
                  type="checkbox"
                  checked={agreeTerms}
                  onChange={(e) => setAgreeTerms(e.target.checked)}
                  className="mt-0.5 w-4 h-4 rounded accent-primary border-[#f3dcdb]"
                />
                <span className="text-[#78716c] text-[11px] leading-tight">
                  Tôi đồng ý với các điều khoản dịch vụ và xác nhận đơn hàng thuộc giấy phép{" "}
                  <strong className="text-[#1c1917]">Commercial Standard License</strong>.
                </span>
              </label>

              {isPaid ? (
                <div className="p-6 rounded-3xl bg-emerald-50/80 dark:bg-emerald-950/20 border border-emerald-500/30 text-center space-y-4 animate-in zoom-in-95 duration-200">
                  <div className="w-12 h-12 rounded-full bg-emerald-500/10 text-emerald-600 flex items-center justify-center mx-auto border border-emerald-500/20">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>

                  <div className="space-y-1">
                    <h3 className="text-base font-bold text-[#1c1917] dark:text-white">
                      Thanh toán đã được phê duyệt thành công!
                    </h3>
                    <p className="text-xs text-[#78716c] leading-relaxed max-w-sm mx-auto">
                      Admin đã tiếp nhận đơn hàng <strong className="font-mono text-primary font-bold">#{createdOrder?.orderCode}</strong> và đang chuẩn bị setup template cho bạn.
                    </p>
                  </div>

                  {/* Cụm 3 nút điều hướng & hành động */}
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-2">
                    <Link
                      href={`/order-tracking/${createdOrder?.orderCode}`}
                      className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-primary text-white text-xs font-bold hover:opacity-90 transition-opacity inline-flex items-center justify-center gap-1.5 shadow-sm shadow-primary/20"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Theo dõi tiến độ & Nhận link</span>
                    </Link>

                    <a
                      href={`https://zalo.me/${paymentData?.zaloPhone || settings.zaloPhone}`}
                      target="_blank"
                      rel="noreferrer"
                      className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 transition-colors inline-flex items-center justify-center gap-1.5 shadow-xs"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>Nhắn Zalo Admin</span>
                    </a>

                    <Link
                      href="/"
                      className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-[#f3dcdb] dark:border-[#2a1d25] bg-white dark:bg-[#181216] text-[#78716c] text-xs font-semibold hover:text-[#1c1917] dark:hover:text-white inline-flex items-center justify-center gap-1.5"
                    >
                      <Home className="w-3.5 h-3.5" />
                      <span>Trang chủ</span>
                    </Link>
                  </div>
                </div>
              ) : createdOrder ? (
                <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-center space-y-2.5">
                  <div className="flex items-center justify-center gap-2 text-amber-700 font-bold text-xs">
                    <Clock className="w-4 h-4 animate-spin" />
                    <span>Đang chờ chuyển khoản cho mã #{createdOrder.orderCode} (hiệu lực 15 phút)...</span>
                  </div>
                  <p className="text-[11px] text-[#78716c]">
                    Đơn hàng chỉ chính thức được ghi nhận ngay sau khi tiền vào PayOS. Hệ thống tự động kiểm tra mỗi 2.5s.
                  </p>
                  <button
                    type="button"
                    onClick={handleCancelPendingSession}
                    className="inline-flex items-center justify-center px-3.5 py-1.5 rounded-xl border border-[#f3dcdb] bg-white text-[11px] font-semibold text-[#78716c] hover:text-primary transition-colors cursor-pointer"
                  >
                    Hủy mã QR &amp; Sửa lại thông tin
                  </button>
                </div>
              ) : (
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 rounded-2xl bg-primary text-white font-bold text-sm hover:opacity-90 transition-opacity flex items-center justify-center gap-2 shadow-lg shadow-primary/25 cursor-pointer disabled:opacity-50"
                >
                  {submitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <Lock className="w-4 h-4" />
                      <span>Thanh toán ngay qua VietQR {formattedVnd}</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          {/* CỘT PHẢI (5 COLS): Tóm tắt sản phẩm thực tế */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white border border-[#f3dcdb] rounded-3xl p-6 sm:p-7 shadow-xs space-y-5">
              <div className="flex items-center justify-between border-b border-[#f3dcdb] pb-3">
                <h2 className="text-base font-bold text-[#1c1917]">Tóm tắt đơn hàng</h2>
                <span className="text-[10px] font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-md uppercase">
                  1 ASSET ĐƯỢC CHỌN
                </span>
              </div>

              {asset ? (
                <div className="flex items-start gap-3.5">
                  <img
                    src={asset.thumbnailUrl}
                    alt={asset.title}
                    className="w-16 h-16 rounded-2xl object-cover border border-[#f3dcdb] shrink-0"
                  />
                  <div className="space-y-1 min-w-0">
                    <span className="text-[10px] font-bold tracking-wider text-primary uppercase">
                      {asset.category || "TEMPLATE SUITE"}
                    </span>
                    <h3 className="font-bold text-sm text-[#1c1917] leading-tight line-clamp-2">
                      {asset.title}
                    </h3>
                    <p className="text-[11px] text-[#78716c]">
                      Bởi {asset.creator?.name || "GiftSpace Studio"}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="py-6 text-center text-xs text-[#78716c]">
                  Không tìm thấy thông tin sản phẩm.
                </div>
              )}

              {/* Nhập mã giảm giá */}
              <div className="border-t border-[#f3dcdb] pt-3 space-y-2 text-xs">
                <label className="font-semibold text-[#1c1917] block">
                  Mã giảm giá (Coupon)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    disabled={!!createdOrder || validatingCoupon}
                    value={couponCode}
                    onChange={(e) => {
                      setCouponCode(e.target.value.toUpperCase());
                      if (appliedCoupon) setAppliedCoupon(null);
                    }}
                    placeholder="Nhập mã (VD: CREATOR10)"
                    className="flex-1 px-3 py-2 rounded-xl bg-[#fff5f5] border border-[#f3dcdb] font-mono uppercase text-xs focus:outline-none focus:border-primary disabled:opacity-60"
                  />
                  <button
                    type="button"
                    disabled={!!createdOrder || validatingCoupon}
                    onClick={handleApplyCoupon}
                    className="px-4 py-2 rounded-xl bg-primary/10 text-primary font-bold hover:bg-primary/20 transition-colors cursor-pointer disabled:opacity-50 inline-flex items-center gap-1"
                  >
                    {validatingCoupon && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    <span>Áp dụng</span>
                  </button>
                </div>
                {appliedCoupon && (
                  <p className="text-[11px] text-emerald-600 font-medium">
                    ✓ Đang áp dụng mã <strong className="font-mono">{appliedCoupon.code}</strong>: Giảm{" "}
                    {appliedCoupon.discountType === "PERCENTAGE"
                      ? `${appliedCoupon.discountValue}%`
                      : `${Math.round(appliedCoupon.discountValue).toLocaleString("vi-VN")}đ`}
                  </p>
                )}
              </div>

              {/* Bảng giá */}
              <div className="border-t border-[#f3dcdb] pt-3 space-y-2 text-xs">
                <div className="flex justify-between text-[#78716c]">
                  <span>Giá niêm yết:</span>
                  <span>{formattedOriginalVnd}</span>
                </div>
                {discountVnd > 0 && (
                  <div className="flex justify-between text-emerald-600 font-semibold">
                    <span>Giảm giá ({appliedCoupon?.code}):</span>
                    <span>-{discountVnd.toLocaleString("vi-VN")}đ</span>
                  </div>
                )}
                <div className="flex justify-between text-[#78716c]">
                  <span>Thuế VAT:</span>
                  <span>0đ</span>
                </div>

                <div className="border-t border-[#f3dcdb] pt-3 flex items-baseline justify-between">
                  <div>
                    <p className="text-xs font-bold text-[#1c1917]">TỔNG THANH TOÁN</p>
                    <p className="text-[10px] text-[#78716c]">Bao gồm quyền sở hữu trọn gói</p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-primary">{formattedVnd}</p>
                  </div>
                </div>
              </div>

              <div className="border-t border-[#f3dcdb] pt-3 space-y-1.5 text-xs text-[#78716c]">
                <p className="font-bold text-[#1c1917] text-[11px] uppercase tracking-wider">
                  BÀN GIAO SAU THANH TOÁN:
                </p>
                <p className="flex items-center gap-2">✓ Thay đổi hình ảnh phù hợp theo nhu cầu</p>
                <p className="flex items-center gap-2">✓ Hỗ trợ kỹ thuật qua Zalo nhanh chóng</p>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-xs text-[#78716c] bg-[#fff9f9]">
          <Loader2 className="w-6 h-6 animate-spin text-primary mr-2" />
          <span>Đang chuẩn bị trang thanh toán an toàn...</span>
        </div>
      }
    >
      <CheckoutContent />
    </Suspense>
  );
}