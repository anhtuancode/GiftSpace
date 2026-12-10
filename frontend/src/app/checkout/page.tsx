// frontend/src/app/checkout/page.tsx
"use client";

import { Suspense, useState, useEffect, useRef, FormEvent } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import {
  Lock,
  CheckCircle2,
  ArrowRight,
  QrCode,
  AtSign,
  User,
  Phone,
  Loader2,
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
import { PaymentQrModal } from "@/features/payment/components/payment-qr-modal";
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

  // State thanh toán & Popup QR
  const [submitting, setSubmitting] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [createdOrder, setCreatedOrder] = useState<OrderItem | null>(null);
  const [paymentData, setPaymentData] = useState<VietQRResponse | null>(null);
  const [isPaid, setIsPaid] = useState(false);

  const pollingRef = useRef<NodeJS.Timeout | null>(null);

  // 1. Lấy thông tin sản phẩm, cấu hình và người dùng hiện tại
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

  // 2. Polling trạng thái thanh toán khi Popup QR đang mở
  useEffect(() => {
    if (!createdOrder?.orderCode || !paymentData || isPaid) return;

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
        showToast("Mã VietQR đã hết hạn hoặc bị hủy. Vui lòng tạo lại mã mới.", "error");
      }
    }, 2500);

    return () => {
      if (pollingRef.current) clearInterval(pollingRef.current);
    };
  }, [createdOrder?.orderCode, paymentData, isPaid, router, showToast]);

  // Hủy phiên chờ trên Popup QR để quay lại chỉnh sửa form
  const handleCancelPendingSession = async () => {
    if (!createdOrder) return;
    setCancelling(true);
    if (pollingRef.current) clearInterval(pollingRef.current);
    await cancelPendingOrderAction(createdOrder.orderCode);
    setCancelling(false);
    setCreatedOrder(null);
    setPaymentData(null);
    showToast("Đã hủy giao dịch chờ. Bạn có thể chỉnh sửa thông tin và thanh toán lại.", "success");
  };

  // 3. Bấm Xác nhận & Thanh toán -> tạo phiên + sinh QR -> mở Popup lớn giữa màn hình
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
      showToast(res.message || "Không thể khởi tạo thanh toán.", "error");
      return;
    }

    const qrRes = await getVietQRResultAction(res.data.orderCode);
    setSubmitting(false);

    if (!qrRes.success || !qrRes.data) {
      await cancelPendingOrderAction(res.data.orderCode);
      showToast(
        qrRes.message || "Không thể tạo mã VietQR lúc này. Vui lòng thử lại sau ít phút.",
        "error",
      );
      return;
    }

    setCreatedOrder(res.data);
    setPaymentData(qrRes.data);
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

  const isPopupOpen = !!(createdOrder && paymentData);

  if (loadingAsset) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 text-xs text-muted-foreground">
        <Loader2 className="w-7 h-7 animate-spin text-primary" />
        <span>Đang kết nối kho dữ liệu sản phẩm...</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen text-foreground py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border pb-6">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Link href="/" className="hover:text-primary transition-colors">
                Digital Assets Hub
              </Link>
              <span>›</span>
              <span className="truncate max-w-[200px] sm:max-w-xs font-medium">
                {asset?.title || "Sản phẩm mẫu"}
              </span>
              <span>›</span>
              <span className="text-primary font-medium">Thanh toán an toàn</span>
            </div>

            <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border border-badge-border bg-badge-bg text-badge-text text-[10px] font-bold tracking-wider uppercase">
              XÁC THỰC GIAO DỊCH &amp; BẢN QUYỀN
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
              Thanh toán
            </h1>
          </div>
        </div>

        {/* Khung 2 Cột */}
        <form onSubmit={handleCreateOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* CỘT TRÁI (7 COLS): Thông tin nhận sản phẩm & Phương thức thanh toán */}
          <div className="lg:col-span-7 space-y-6">
            {/* Box 1: Thông tin người mua */}
            <div className="bg-surface border border-border rounded-3xl p-6 sm:p-7 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-badge-bg border border-badge-border text-primary dark:text-[#f47296] flex items-center justify-center text-xs font-bold">
                    1
                  </span>
                  <h2 className="text-base font-bold text-foreground">
                    Thông tin nhận sản phẩm &amp; Giấy phép
                  </h2>
                </div>
                <span className="text-[10px] font-bold text-badge-text bg-badge-bg border border-badge-border px-2 py-0.5 rounded-md uppercase">
                  BẮT BUỘC
                </span>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">
                  Email nhận sản phẩm *
                </label>
                <div className="relative">
                  <AtSign className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input
                    type="email"
                    required
                    disabled={isPopupOpen || submitting}
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="email@example.com"
                    className="w-full pl-9 pr-4 py-2.5 text-xs rounded-xl bg-surface-recessed border border-border focus:outline-none focus:border-primary text-foreground placeholder:text-muted-foreground disabled:opacity-60"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground">
                    Họ và tên người sở hữu *
                  </label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input
                      type="text"
                      required
                      disabled={isPopupOpen || submitting}
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Nguyễn Văn A"
                      className="w-full pl-9 pr-4 py-2.5 text-xs rounded-xl bg-surface-recessed border border-border focus:outline-none focus:border-primary text-foreground placeholder:text-muted-foreground disabled:opacity-60"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground">
                    Số điện thoại (Zalo) *
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input
                      type="tel"
                      required
                      disabled={isPopupOpen || submitting}
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="0987654321"
                      className="w-full pl-9 pr-4 py-2.5 text-xs rounded-xl bg-surface-recessed border border-border focus:outline-none focus:border-primary text-foreground placeholder:text-muted-foreground disabled:opacity-60"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Box 2: Chọn phương thức thanh toán gọn gàng (Popup QR chỉ hiện khi bấm Xác nhận) */}
            <div className="bg-surface border border-border rounded-3xl p-6 sm:p-7 shadow-xs space-y-4">
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-full bg-badge-bg border border-badge-border text-primary dark:text-[#f47296] flex items-center justify-center text-xs font-bold">
                  2
                </span>
                <h2 className="text-base font-bold text-foreground">Phương thức thanh toán</h2>
              </div>

              <div className="p-4 rounded-2xl border-2 border-primary bg-surface-recessed flex items-center justify-between gap-3">
                <div className="flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-primary text-primary-foreground flex items-center justify-center shrink-0 shadow-sm shadow-primary/25">
                    <QrCode className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-foreground">
                      Chuyển khoản ngân hàng (VietQR)
                    </p>
                    <p className="text-[11px] text-muted-foreground mt-0.5">
                      Hỗ trợ quét mã trên mọi ứng dụng Ngân hàng và Ví điện tử tại Việt Nam
                    </p>
                  </div>
                </div>
                <CheckCircle2 className="w-5 h-5 text-primary shrink-0" />
              </div>
            </div>

            {/* Điều khoản & Nút Xác nhận thanh toán */}
            <div className="space-y-4">
              <label className="flex items-start gap-2.5 cursor-pointer text-xs">
                <input
                  type="checkbox"
                  checked={agreeTerms}
                  onChange={(e) => setAgreeTerms(e.target.checked)}
                  className="mt-0.5 w-4 h-4 rounded accent-primary border-border"
                />
                <span className="text-muted-foreground text-[11px] leading-tight">
                  Tôi đồng ý với các điều khoản dịch vụ và xác nhận đơn hàng thuộc giấy phép{" "}
                  <strong className="text-foreground">Commercial Standard License</strong>.
                </span>
              </label>

              <button
                type="submit"
                disabled={submitting || isPopupOpen}
                className="w-full py-3.5 rounded-2xl bg-primary text-primary-foreground font-bold text-sm hover:opacity-90 transition-opacity flex items-center justify-center gap-2 shadow-lg shadow-primary/25 cursor-pointer disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Đang khởi tạo mã QR...</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4" />
                    <span>Xác nhận &amp; Thanh toán {formattedVnd}</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </div>

          {/* CỘT PHẢI (5 COLS): Tóm tắt sản phẩm */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-surface border border-border rounded-3xl p-6 sm:p-7 shadow-xs space-y-5">
              <div className="flex items-center justify-between border-b border-border pb-3">
                <h2 className="text-base font-bold text-foreground">Tóm tắt đơn hàng</h2>
                <span className="text-[10px] font-bold text-badge-text bg-badge-bg border border-badge-border px-2 py-0.5 rounded-md uppercase">
                  1 ASSET ĐƯỢC CHỌN
                </span>
              </div>

              {asset ? (
                <div className="flex items-start gap-3.5">
                  <img
                    src={asset.thumbnailUrl}
                    alt={asset.title}
                    className="w-16 h-16 rounded-2xl object-cover border border-border shrink-0"
                  />
                  <div className="space-y-1 min-w-0">
                    <span className="text-[10px] font-bold tracking-wider text-primary dark:text-[#f47296] uppercase">
                      {asset.category || "TEMPLATE SUITE"}
                    </span>
                    <h3 className="font-bold text-sm text-foreground leading-tight line-clamp-2">
                      {asset.title}
                    </h3>
                    <p className="text-[11px] text-muted-foreground">
                      Bởi {asset.creator?.name || "GiftSpace Studio"}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="py-6 text-center text-xs text-muted-foreground">
                  Không tìm thấy thông tin sản phẩm.
                </div>
              )}

              {/* Nhập mã giảm giá */}
              <div className="border-t border-border pt-3 space-y-2 text-xs">
                <label className="font-semibold text-foreground block">
                  Mã giảm giá (Coupon)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    disabled={isPopupOpen || validatingCoupon}
                    value={couponCode}
                    onChange={(e) => {
                      setCouponCode(e.target.value.toUpperCase());
                      if (appliedCoupon) setAppliedCoupon(null);
                    }}
                    placeholder="Nhập mã (VD: CREATOR10)"
                    className="flex-1 px-3 py-2 rounded-xl bg-surface-recessed border border-border font-mono uppercase text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary disabled:opacity-60"
                  />
                  <button
                    type="button"
                    disabled={isPopupOpen || validatingCoupon}
                    onClick={handleApplyCoupon}
                    className="px-4 py-2 rounded-xl bg-surface-elevated border border-border-elevated text-primary dark:text-badge-text font-bold hover:bg-surface-elevated-hover transition-colors cursor-pointer disabled:opacity-50 inline-flex items-center gap-1"
                  >
                    {validatingCoupon && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    <span>Áp dụng</span>
                  </button>
                </div>
                {appliedCoupon && (
                  <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
                    ✓ Đang áp dụng mã <strong className="font-mono">{appliedCoupon.code}</strong>: Giảm{" "}
                    {appliedCoupon.discountType === "PERCENTAGE"
                      ? `${appliedCoupon.discountValue}%`
                      : `${Math.round(appliedCoupon.discountValue).toLocaleString("vi-VN")}đ`}
                  </p>
                )}
              </div>

              {/* Bảng giá */}
              <div className="border-t border-border pt-3 space-y-2 text-xs">
                <div className="flex justify-between text-muted-foreground">
                  <span>Giá niêm yết:</span>
                  <span>{formattedOriginalVnd}</span>
                </div>
                {discountVnd > 0 && (
                  <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-semibold">
                    <span>Giảm giá ({appliedCoupon?.code}):</span>
                    <span>-{discountVnd.toLocaleString("vi-VN")}đ</span>
                  </div>
                )}
                <div className="flex justify-between text-muted-foreground">
                  <span>Thuế VAT:</span>
                  <span>0đ</span>
                </div>

                <div className="border-t border-border pt-3 flex items-baseline justify-between">
                  <div>
                    <p className="text-xs font-bold text-foreground">TỔNG THANH TOÁN</p>
                    <p className="text-[10px] text-muted-foreground">Bao gồm quyền sở hữu trọn gói</p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-primary">{formattedVnd}</p>
                  </div>
                </div>
              </div>

              <div className="border-t border-border pt-3 space-y-1.5 text-xs text-muted-foreground">
                <p className="font-bold text-foreground text-[11px] uppercase tracking-wider">
                  BÀN GIAO SAU THANH TOÁN:
                </p>
                <p className="flex items-center gap-2">✓ Thay đổi hình ảnh phù hợp theo nhu cầu</p>
                <p className="flex items-center gap-2">✓ Hỗ trợ kỹ thuật qua Zalo nhanh chóng</p>
              </div>
            </div>
          </div>
        </form>
      </div>

      {/* Popup QR lớn ở giữa màn hình */}
      <PaymentQrModal
        isOpen={isPopupOpen}
        paymentData={paymentData}
        orderCode={createdOrder?.orderCode || ""}
        assetTitle={asset?.title || "Sản phẩm GiftSpace"}
        zaloPhone={paymentData?.zaloPhone || settings.zaloPhone}
        isPaid={isPaid}
        cancelling={cancelling}
        onCancel={handleCancelPendingSession}
      />
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-xs text-muted-foreground bg-background">
          <Loader2 className="w-6 h-6 animate-spin text-primary mr-2" />
          <span>Đang chuẩn bị trang thanh toán an toàn...</span>
        </div>
      }
    >
      <CheckoutContent />
    </Suspense>
  );
}
