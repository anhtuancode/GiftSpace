"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  Zap,
  Lock,
  Download,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  Star,
  Copy,
  Check,
  QrCode,
  CreditCard,
  Wallet,
  AtSign,
  User,
  Building2,
  FileText,
} from "lucide-react";

export default function CheckoutPage() {
  const [paymentMethod, setPaymentMethod] = useState<"vietqr" | "card" | "crypto">("vietqr");
  const [copiedAccount, setCopiedAccount] = useState(false);
  const [copiedMemo, setCopiedMemo] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(true);
  const [notifyUpdate, setNotifyUpdate] = useState(true);
  const [couponCode, setCouponCode] = useState("CREATOR10");
  const [isCouponApplied, setIsCouponApplied] = useState(true);

  const accountNumber = "9880 1289 9999";
  const transferMemo = "CC-LUMINA-8821";

  const handleCopyAccount = () => {
    navigator.clipboard.writeText(accountNumber.replace(/\s+/g, ""));
    setCopiedAccount(true);
    setTimeout(() => setCopiedAccount(false), 2000);
  };

  const handleCopyMemo = () => {
    navigator.clipboard.writeText(transferMemo);
    setCopiedMemo(true);
    setTimeout(() => setCopiedMemo(false), 2000);
  };

  return (
    <div className="min-h-screen bg-[#fff9f9] text-[#1c1917] py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* 1. Header & Breadcrumb */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#f3dcdb] pb-6">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs text-[#78716c]">
              <Link href="/" className="hover:text-primary transition-colors">Digital Assets Hub</Link>
              <span>›</span>
              <span>Lumina Portfolio Suite</span>
              <span>›</span>
              <span className="text-primary font-medium">Thanh toán an toàn</span>
            </div>

            <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border border-primary/20 bg-primary/5 text-primary text-[10px] font-bold tracking-wider uppercase">
              XÁC THỰC GIAO DỊCH & BẢN QUYỀN
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1c1917]">
              Thanh toán & Nhận mã nguồn
            </h1>
          </div>

          {/* Security badges */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 text-xs text-[#78716c]">
            <div className="flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-full border border-[#f3dcdb] shadow-xs">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span className="font-semibold text-[#1c1917]">SSL 256-BIT SECURED</span>
            </div>
            <div className="flex items-center gap-4 text-[11px]">
              <span className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                Bàn giao tự động qua Email & GitHub
              </span>
              <span className="flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-amber-500" />
                Khởi tạo tức thì
              </span>
            </div>
          </div>
        </div>

        {/* 2. Main 2-Column Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* CỘT TRÁI (7 COLS): Thông tin nhận mã nguồn & Phương thức thanh toán */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Box 1: Thông tin nhận mã nguồn & Giấy phép */}
            <div className="bg-white border border-[#f3dcdb] rounded-3xl p-6 sm:p-7 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold">
                    1
                  </span>
                  <h2 className="text-base font-bold text-[#1c1917]">
                    Thông tin nhận mã nguồn & Giấy phép
                  </h2>
                </div>
                <span className="text-[10px] font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-md uppercase">
                  BẮT BUỘC
                </span>
              </div>

              {/* Email nhận mã nguồn */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-[#1c1917]">
                    Email nhận mã nguồn (GitHub Invite & ZIP)
                  </label>
                  <span className="text-[11px] text-primary font-medium">Quan trọng</span>
                </div>
                <div className="relative">
                  <AtSign className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#78716c]" />
                  <input
                    type="email"
                    defaultValue="alex.design@aurora.studio"
                    className="w-full pl-9 pr-4 py-2.5 text-xs rounded-xl bg-[#fff5f5] border border-primary/20 focus:outline-none focus:border-primary text-[#1c1917]"
                  />
                </div>
                <p className="text-[11px] text-[#78716c]">
                  Hệ thống sẽ gửi link GitHub Repo cá nhân và file nén đính kèm ngay khi giao dịch thành công.
                </p>
              </div>

              {/* 2 ô: Họ tên & MST */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#1c1917]">Họ và tên người sở hữu</label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#78716c]" />
                    <input
                      type="text"
                      defaultValue="Nguyễn Văn A"
                      className="w-full pl-9 pr-4 py-2.5 text-xs rounded-xl bg-[#fff5f5] border border-primary/20 focus:outline-none focus:border-primary text-[#1c1917]"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-[#1c1917]">Mã số thuế / Công ty</label>
                    <span className="text-[11px] text-[#78716c]">Tùy chọn</span>
                  </div>
                  <div className="relative">
                    <Building2 className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#78716c]" />
                    <input
                      type="text"
                      placeholder="0101234567 (Để xuất e-VAT)"
                      className="w-full pl-9 pr-4 py-2.5 text-xs rounded-xl bg-[#fff5f5] border border-primary/20 focus:outline-none focus:border-primary text-[#1c1917] placeholder:text-[#78716c]"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Box 2: Phương thức thanh toán */}
            <div className="bg-white border border-[#f3dcdb] rounded-3xl p-6 sm:p-7 shadow-xs space-y-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold">
                    2
                  </span>
                  <h2 className="text-base font-bold text-[#1c1917]">Phương thức thanh toán</h2>
                </div>
                <span className="text-xs font-semibold text-emerald-600 flex items-center gap-1">
                  <Lock className="w-3.5 h-3.5" /> KHỬ TỪ & MÃ HÓA
                </span>
              </div>

              {/* Tabs phương thức thanh toán */}
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setPaymentMethod("vietqr")}
                  className={`py-2.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    paymentMethod === "vietqr"
                      ? "bg-primary text-white shadow-sm shadow-primary/20"
                      : "border border-[#f3dcdb] bg-white text-[#78716c] hover:bg-[#fff5f5]"
                  }`}
                >
                  <QrCode className="w-4 h-4" />
                  <span>VietQR / MoMo</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod("card")}
                  className={`py-2.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    paymentMethod === "card"
                      ? "bg-primary text-white shadow-sm shadow-primary/20"
                      : "border border-[#f3dcdb] bg-white text-[#78716c] hover:bg-[#fff5f5]"
                  }`}
                >
                  <CreditCard className="w-4 h-4" />
                  <span>Thẻ Quốc tế</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod("crypto")}
                  className={`py-2.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    paymentMethod === "crypto"
                      ? "bg-primary text-white shadow-sm shadow-primary/20"
                      : "border border-[#f3dcdb] bg-white text-[#78716c] hover:bg-[#fff5f5]"
                  }`}
                >
                  <Wallet className="w-4 h-4" />
                  <span>PayPal / Crypto</span>
                </button>
              </div>

              {/* Chi tiết chuyển khoản VietQR */}
              {paymentMethod === "vietqr" && (
                <div className="p-5 rounded-2xl bg-[#fff5f5] border border-primary/20 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                  {/* Khung mã QR */}
                  <div className="md:col-span-5 flex flex-col items-center justify-center bg-white p-4 rounded-2xl border border-[#f3dcdb] shadow-2xs">
                    <div className="w-44 h-44 relative flex items-center justify-center">
                      <img
                        src="https://api.vietqr.io/image/970422-988012899999-compact2.jpg?amount=1199000&addInfo=CC-LUMINA-8821&accountName=NGUYEN%20TRUONG%20VU"
                        alt="VietQR MBBank"
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <span className="text-[10px] text-[#78716c] font-medium text-center mt-2">
                      Quét bằng ứng dụng Ngân hàng hoặc MoMo
                    </span>
                  </div>

                  {/* Thông tin tài khoản */}
                  <div className="md:col-span-7 space-y-3 text-xs">
                    <div>
                      <span className="text-[#78716c] text-[11px]">NGÂN HÀNG THỤ HƯỞNG</span>
                      <p className="font-bold text-[#1c1917] text-sm">MB Bank (Quân Đội)</p>
                    </div>

                    <div>
                      <span className="text-[#78716c] text-[11px]">SỐ TÀI KHOẢN</span>
                      <div className="flex items-center justify-between p-2 rounded-xl bg-white border border-[#f3dcdb] mt-0.5">
                        <span className="font-mono font-bold text-sm text-[#1c1917]">{accountNumber}</span>
                        <button
                          type="button"
                          onClick={handleCopyAccount}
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
                        <span>NGUYEN ANH TUAN</span>
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      </p>
                    </div>

                    <div>
                      <span className="text-[#78716c] text-[11px]">NỘI DUNG CHUYỂN KHOẢN (Tự động nhận diện)</span>
                      <div className="flex items-center justify-between p-2 rounded-xl bg-white border border-[#f3dcdb] mt-0.5">
                        <span className="font-mono font-bold text-xs text-primary">{transferMemo}</span>
                        <button
                          type="button"
                          onClick={handleCopyMemo}
                          className="flex items-center gap-1 text-[11px] font-semibold text-primary hover:opacity-80 cursor-pointer"
                        >
                          {copiedMemo ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>{copiedMemo ? "Đã chép" : "Sao chép"}</span>
                        </button>
                      </div>
                    </div>

                    <p className="text-[11px] text-[#78716c] leading-tight pt-1">
                      💬 Hệ thống tự động kích hoạt license trong 30 – 60 giây sau khi nhận tiền.
                    </p>
                  </div>
                </div>
              )}

              {paymentMethod !== "vietqr" && (
                <div className="p-8 text-center text-xs text-[#78716c] rounded-2xl bg-[#fff5f5] border border-[#f3dcdb]">
                  Cổng thanh toán quốc tế đang kết nối trong Sandbox. Vui lòng chọn VietQR để hoàn tất ngay.
                </div>
              )}
            </div>

            {/* Checkbox điều khoản & Nút Submit */}
            <div className="space-y-4">
              <div className="space-y-2 text-xs">
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={agreeTerms}
                    onChange={(e) => setAgreeTerms(e.target.checked)}
                    className="mt-0.5 w-4 h-4 rounded accent-primary border-[#f3dcdb]"
                  />
                  <span className="text-[#78716c] text-[11px] leading-tight">
                    Tôi đồng ý với <a href="#terms" className="text-[#1c1917] underline">Điều khoản dịch vụ</a> và xác nhận đơn hàng thuộc giấy phép <strong className="text-[#1c1917]">Commercial Standard License</strong> (Sử dụng cho không giới hạn dự án thương mại cá nhân hoặc 01 sản phẩm SaaS/Client cuối).
                  </span>
                </label>

                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={notifyUpdate}
                    onChange={(e) => setNotifyUpdate(e.target.checked)}
                    className="mt-0.5 w-4 h-4 rounded accent-primary border-[#f3dcdb]"
                  />
                  <span className="text-[#78716c] text-[11px] leading-tight">
                    Gửi thông báo cập nhật phiên bản mới (v2.5+ Next.js 15) và tài liệu bảo trì qua email này.
                  </span>
                </label>
              </div>

              {/* Nút thanh toán chính */}
              <button
                type="button"
                className="w-full py-3.5 rounded-2xl bg-primary text-white font-bold text-sm hover:opacity-90 transition-opacity flex items-center justify-center gap-2 shadow-lg shadow-primary/25 cursor-pointer"
              >
                <Lock className="w-4 h-4" />
                <span>Xác nhận & Thanh toán $49 (~1.199.000đ)</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              {/* 3 cam kết dưới nút */}
              <div className="grid grid-cols-3 gap-2 pt-2 text-center text-[11px] text-[#78716c]">
                <span className="flex items-center justify-center gap-1">
                  <Download className="w-3.5 h-3.5 text-primary" /> Link tải trực tiếp sau 3s
                </span>
                <span className="flex items-center justify-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Bản quyền sạch 100%
                </span>
                <span className="flex items-center justify-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-primary" /> Discord Dev Support
                </span>
              </div>
            </div>
          </div>

          {/* CỘT PHẢI (5 COLS): Tóm tắt đơn hàng & Đánh giá */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Box Tóm tắt đơn hàng */}
            <div className="bg-white border border-[#f3dcdb] rounded-3xl p-6 sm:p-7 shadow-xs space-y-5">
              <div className="flex items-center justify-between border-b border-[#f3dcdb] pb-3">
                <h2 className="text-base font-bold text-[#1c1917]">Tóm tắt đơn hàng</h2>
                <span className="text-[10px] font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-md">
                  1 ASSET ĐƯỢC CHỌN
                </span>
              </div>

              {/* Item Preview */}
              <div className="flex items-start gap-3.5">
                <img
                  src="https://images.unsplash.com/photo-1497366216548-37526070297c?w=300&auto=format&fit=crop&q=80"
                  alt="Lumina Suite"
                  className="w-16 h-16 rounded-2xl object-cover border border-[#f3dcdb] shrink-0"
                />
                <div className="space-y-1">
                  <span className="text-[10px] font-bold tracking-wider text-primary">TEMPLATE SUITE</span>
                  <h3 className="font-bold text-sm text-[#1c1917] leading-tight">
                    Lumina — Minimalist Portfolio & Age...
                  </h3>
                  <p className="text-[11px] text-[#78716c]">Bởi Studio Aurora • Phiên bản 2.4</p>
                  <div className="flex items-center gap-1.5 pt-0.5 text-[10px] text-[#78716c]">
                    <span className="px-1.5 py-0.2 rounded bg-[#fff5f5] border border-[#f3dcdb]">Figma</span>
                    <span className="px-1.5 py-0.2 rounded bg-[#fff5f5] border border-[#f3dcdb]">Next.js 14</span>
                    <span className="px-1.5 py-0.2 rounded bg-[#fff5f5] border border-[#f3dcdb]">Tailwind</span>
                  </div>
                </div>
              </div>

              {/* Bảng chi tiết bản quyền */}
              <div className="p-3.5 rounded-2xl bg-[#fff9f9] border border-[#f3dcdb] space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#78716c]">Loại bản quyền:</span>
                  <span className="font-semibold text-[#1c1917]">Standard Commercial (Lifetime)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#78716c]">Cập nhật mã nguồn:</span>
                  <span className="font-semibold text-[#1c1917]">Trọn đời</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#78716c]">Quyền riêng tư:</span>
                  <span className="font-semibold text-[#1c1917]">Truy cập Private Repo</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#78716c]">Hỗ trợ kỹ thuật:</span>
                  <span className="font-semibold text-[#1c1917]">6 tháng trực tiếp</span>
                </div>
              </div>

              {/* Ô Mã ưu đãi */}
              <div className="space-y-1.5">
                <span className="text-[11px] font-bold text-[#78716c] uppercase">MÃ ƯU ĐÃI / PHIẾU QUÀ TẶNG</span>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    className="flex-1 px-3 py-2 text-xs rounded-xl bg-[#fff9f9] border border-[#f3dcdb] focus:outline-none focus:border-primary font-mono text-[#1c1917]"
                  />
                  <button
                    type="button"
                    className="px-4 py-2 rounded-xl bg-primary/10 text-primary hover:bg-primary/20 text-xs font-bold transition-colors cursor-pointer"
                  >
                    Áp dụng
                  </button>
                </div>
                {isCouponApplied && (
                  <p className="text-[11px] text-emerald-600 flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" /> Đã kích hoạt ưu đãi đối tác sáng tạo CREATOR10 (-$10)
                  </p>
                )}
              </div>

              {/* Bảng tính giá */}
              <div className="border-t border-[#f3dcdb] pt-3 space-y-2 text-xs">
                <div className="flex justify-between text-[#78716c]">
                  <span>Giá gốc niêm yết:</span>
                  <span className="line-through">$79.00</span>
                </div>
                <div className="flex justify-between text-[#78716c]">
                  <span>Flash Sale giới hạn (Hôm nay):</span>
                  <span className="text-primary font-semibold">-$30.00</span>
                </div>
                <div className="flex justify-between text-[#78716c]">
                  <span>Mã giảm giá CREATOR10:</span>
                  <span className="text-emerald-600 font-semibold">Đã áp dụng trong giá</span>
                </div>
                <div className="flex justify-between text-[#78716c]">
                  <span>Thuế giá trị gia tăng (VAT):</span>
                  <span>$0.00</span>
                </div>

                <div className="border-t border-[#f3dcdb] pt-3 flex items-baseline justify-between">
                  <div>
                    <p className="text-xs font-bold text-[#1c1917]">TỔNG THANH TOÁN</p>
                    <p className="text-[10px] text-[#78716c]">Bao gồm bản quyền thương mại</p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-primary">$49.00</p>
                    <p className="text-[11px] text-[#78716c]">~ 1.199.000 VNĐ</p>
                  </div>
                </div>
              </div>

              {/* Deliverables Checklist */}
              <div className="border-t border-[#f3dcdb] pt-3 space-y-1.5 text-xs text-[#78716c]">
                <p className="font-bold text-[#1c1917] text-[11px] uppercase tracking-wider">BÀN GIAO SAU THANH TOÁN:</p>
                <p className="flex items-center gap-2">✓ Full file thiết kế Figma hoàn chỉnh (Auto-layout, Tokens)</p>
                <p className="flex items-center gap-2">✓ Mã nguồn chuẩn Next.js 14 App Router + Tailwind CSS</p>
                <p className="flex items-center gap-2">✓ Lời mời vào Private GitHub Repo độc quyền</p>
                <p className="flex items-center gap-2">✓ Video hướng dẫn triển khai lên Vercel trong 5 phút</p>
              </div>
            </div>

            {/* Testimonial Box */}
            <div className="bg-white border border-[#f3dcdb] rounded-3xl p-5 shadow-xs space-y-3">
              <div className="flex text-amber-400 gap-0.5">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-current" />
                ))}
              </div>
              <p className="text-xs text-[#78716c] italic leading-relaxed">
                &quot;Template mã nguồn cực sạch, cấu trúc component chuẩn TypeScript. Mình setup chưa đầy 10 phút là deploy xong cho khách hàng agency. Rất đáng từng đồng bỏ ra!&quot;
              </p>
              <div className="flex items-center gap-3 pt-1">
                <img
                  src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80"
                  alt="Alex Trần"
                  className="w-8 h-8 rounded-full object-cover border border-[#f3dcdb]"
                />
                <div>
                  <p className="font-bold text-xs text-[#1c1917]">Alex Trần</p>
                  <p className="text-[10px] text-[#78716c]">Senior Frontend Lead @ Nexus Labs</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 3. Partner Payment Logos Footer */}
        <div className="border-t border-[#f3dcdb] pt-8 text-center space-y-3">
          <p className="text-[11px] font-bold text-[#78716c] tracking-widest uppercase">
            BẢO TRỢ GIAO DỊCH AN TOÀN BỞI CÁC CỔNG ĐỐI TÁC TOÀN CẦU & NỘI ĐỊA
          </p>
          <div className="flex items-center justify-center gap-6 text-[#78716c] opacity-80 flex-wrap text-xs font-semibold">
            <span>stripe</span>
            <span>VISA</span>
            <span>mastercard</span>
            <span>VietQR</span>
            <span>MoMo Pay</span>
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" /> PCI-DSS Compliant
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}