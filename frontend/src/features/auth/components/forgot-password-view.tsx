// src/features/auth/components/forgot-password-view.tsx
"use client";

import { useState } from "react";
import { useAuthModal } from "@/features/auth/store/use-auth-modal";
import { KeyRound, Mail, Send, ArrowLeft, ShoppingBag } from "lucide-react";

export function ForgotPasswordView() {
  const { selectedProduct, setView } = useAuthModal();
  const [method, setMethod] = useState<"email-link" | "otp">("email-link");
  const [email, setEmail] = useState("vu.nguyen@example.com");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Xử lý gửi email / trigger Server Action khôi phục mật khẩu tại đây
  };

  return (
    <div className="space-y-4 text-foreground">
      {/* 1. Header: Badge + Tiêu đề + Đoạn giải thích */}
      <div className="text-center space-y-2 pt-1">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-primary/30 bg-primary/10 text-primary text-xs font-semibold">
          <KeyRound className="w-3.5 h-3.5" />
          <span>Khôi phục tài khoản</span>
        </div>

        <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
          Quên mật khẩu?
        </h2>

        <p className="text-xs text-muted-foreground max-w-xs mx-auto leading-relaxed">
          Đừng lo lắng, hãy nhập địa chỉ email đã đăng ký của bạn. Chúng tôi sẽ gửi mã xác thực (OTP) hoặc liên kết đặt lại mật khẩu trong giây lát.
        </p>
      </div>

      {/* 2. Mini Box giỏ hàng an toàn */}
      {selectedProduct && (
        <div className="flex items-center gap-3 p-3 rounded-2xl bg-[#fff5f5] dark:bg-[#221a20] border border-primary/20 text-left">
          <div className="w-9 h-9 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0">
            <ShoppingBag className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold truncate text-foreground">
              {selectedProduct.title}
            </p>
            <p className="text-[11px] text-muted-foreground leading-tight">
              Đơn hàng & giỏ hàng vẫn được lưu an toàn trong quá trình khôi phục.
            </p>
          </div>
        </div>
      )}

      {/* 3. Form nhập liệu */}
      <form onSubmit={handleSubmit} className="space-y-3.5">
        {/* Email Field */}
        <div className="space-y-1 text-left">
          <label className="text-xs font-semibold text-foreground/90">
            Email đã đăng ký tài khoản
          </label>
          <div className="relative">
            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              required
              className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl bg-surface border border-border focus:outline-none focus:border-primary text-foreground placeholder:text-muted-foreground"
            />
          </div>
        </div>

        {/* Phương thức nhận hướng dẫn (Radio selector 2 cột) */}
        <div className="space-y-1 text-left">
          <label className="text-xs font-semibold text-foreground/90">
            Phương thức nhận hướng dẫn
          </label>
          <div className="grid grid-cols-2 gap-2 text-xs">
            {/* Tùy chọn 1: Link qua Email */}
            <label
              className={`flex items-start gap-2 p-2.5 rounded-xl border cursor-pointer transition-all ${method === "email-link"
                  ? "border-primary bg-primary/5 text-foreground"
                  : "border-border bg-surface text-muted-foreground hover:bg-surface-hover"
                }`}
            >
              <input
                type="radio"
                name="recovery-method"
                checked={method === "email-link"}
                onChange={() => setMethod("email-link")}
                className="mt-0.5 accent-primary"
              />
              <div className="leading-tight">
                <span className="font-bold block text-foreground">Link qua Email</span>
                <span className="text-[10px] text-muted-foreground">Nhận ngay tức thì</span>
              </div>
            </label>

            {/* Tùy chọn 2: Mã OTP 6 số */}
            <label
              className={`flex items-start gap-2 p-2.5 rounded-xl border cursor-pointer transition-all ${method === "otp"
                  ? "border-primary bg-primary/5 text-foreground"
                  : "border-border bg-surface text-muted-foreground hover:bg-surface-hover"
                }`}
            >
              <input
                type="radio"
                name="recovery-method"
                checked={method === "otp"}
                onChange={() => setMethod("otp")}
                className="mt-0.5 accent-primary"
              />
              <div className="leading-tight">
                <span className="font-bold block text-foreground">Mã OTP 6 số</span>
                <span className="text-[10px] text-muted-foreground">Gửi SMS / Email</span>
              </div>
            </label>
          </div>
        </div>

        {/* Nút gửi hướng dẫn */}
        <button
          type="submit"
          className="w-full py-2.5 rounded-xl bg-primary text-primary-foreground text-xs font-bold hover:opacity-90 transition-opacity flex items-center justify-center gap-2 shadow-md shadow-primary/20 cursor-pointer"
        >
          <Send className="w-4 h-4" />
          <span>Gửi hướng dẫn đặt lại mật khẩu</span>
        </button>
      </form>

      {/* 4. Footer Modal: Quay lại Đăng nhập */}
      <div className="space-y-2 pt-1 text-center">
        <button
          onClick={() => setView("login")}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Quay lại Đăng nhập</span>
        </button>

        <p className="text-[11px] text-muted-foreground">
          Không nhận được email?{" "}
          <button type="button" className="underline hover:text-foreground">
            Kiểm tra thư mục Spam
          </button>{" "}
          hoặc{" "}
          <button type="button" className="text-primary hover:underline">
            Liên hệ hỗ trợ trực tiếp
          </button>
        </p>
      </div>
    </div>
  );
}