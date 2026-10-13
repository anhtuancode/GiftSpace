// src/features/auth/components/register-view.tsx
"use client";

import { useState, useActionState, useEffect } from "react";
import { useAuthModal } from "../store/use-auth-modal";
import { registerAction } from "../actions/register";
import { AuthState } from "../types";
import {
  User,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  RotateCcw,
  CheckCircle2,
  ShoppingBag,
  Loader2,
  AlertCircle,
  Sparkles,
} from "lucide-react";

export function RegisterView() {
  const { selectedProduct, setView, closeModal } = useAuthModal();
  const [showPassword, setShowPassword] = useState(false);
  const [password, setPassword] = useState("password123");
  const [agreeTerms, setAgreeTerms] = useState(true);

  const [state, formAction, isPending] = useActionState<AuthState | null, FormData>(
    registerAction,
    null
  );

  // Tính độ mạnh mật khẩu
  const getPasswordStrength = (pass: string) => {
    if (!pass) return { score: 0, text: "" };
    let score = 0;
    if (pass.length >= 6) score++;
    if (pass.length >= 8) score++;
    if (/[A-Z]/.test(pass) || /[0-9]/.test(pass)) score++;
    if (/[^A-Za-z0-9]/.test(pass)) score++;
    const textMap = ["", "Yếu", "Trung bình", "Khá", "Mạnh"];
    return { score, text: textMap[score] };
  };

  const strength = getPasswordStrength(password);

  useEffect(() => {
    if (state?.success) {
      const timer = setTimeout(() => {
        closeModal();
      }, 1200);
      return () => clearTimeout(timer);
    }
  }, [state, closeModal]);

  return (
    <div className="space-y-4 text-foreground">
      {/* 1. Header */}
      <div className="text-center space-y-2 pt-1">
        <div className="inline-flex items-center gap-1.5 p-1 rounded-full border border-primary/20 bg-primary/5 dark:bg-[#251720] text-xs">
          <span className="flex items-center gap-1 px-2.5 py-0.5 text-foreground/90 font-medium text-[11px]">
            <Sparkles className="w-3 h-3 text-primary" />
            <span>Đăng ký thành viên</span>
          </span>
          <span className="px-2 py-0.5 rounded-full bg-primary/20 text-primary font-bold text-[10px]">
            -10% đơn đầu
          </span>
        </div>

        <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
          Tạo tài khoản mới
        </h2>
      </div>

      {/* 2. Mini Box sản phẩm đang mua */}
      {selectedProduct && (
        <div className="flex items-center justify-between gap-3 p-2.5 rounded-2xl bg-[#fff5f5] dark:bg-[#1d1419] border border-primary/20 dark:border-[#2d1e27]">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src={selectedProduct.image}
              alt={selectedProduct.title}
              className="w-10 h-10 rounded-xl object-cover border border-border/80 dark:border-[#2d1e27] shrink-0"
            />
            <div className="min-w-0 text-left">
              <p className="text-xs font-bold truncate text-foreground">
                {selectedProduct.title}
              </p>
              <p className="text-[11px] text-muted-foreground">
                {selectedProduct.license} • <span className="font-bold text-primary">{selectedProduct.price}</span>
              </p>
            </div>
          </div>
          <div className="p-2 text-primary">
            <ShoppingBag className="w-4 h-4" />
          </div>
        </div>
      )}

      {/* Thông báo từ Backend */}
      {state?.message && (
        <div
          className={`p-3 rounded-xl text-xs flex items-center gap-2 border transition-all ${
            state.success
              ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400"
              : "bg-red-500/10 border-red-500/30 text-red-600 dark:text-red-400"
          }`}
        >
          {state.success ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{state.message}</span>
        </div>
      )}

      {/* 3. Form Đăng ký */}
      <form action={formAction} className="space-y-3">
        {/* Họ và tên: name */}
        <div className="space-y-1 text-left">
          <label className="text-[11px] font-semibold text-foreground/90">Họ và tên</label>
          <div className="relative">
            <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
            <input
              name="name"
              type="text"
              required
              defaultValue="Tuan Anh"
              placeholder="Tuan Anh"
              className="w-full pl-9 pr-4 py-2 text-xs rounded-xl bg-surface dark:bg-[#1d1419] border border-border dark:border-[#2d1e27] focus:outline-none focus:border-primary text-foreground placeholder:text-muted-foreground"
            />
          </div>
        </div>

        {/* Email: email */}
        <div className="space-y-1 text-left">
          <label className="text-[11px] font-semibold text-foreground/90">Email của bạn</label>
          <div className="relative">
            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
            <input
              name="email"
              type="email"
              required
              defaultValue="lead11122@giftspace.vn"
              placeholder="lead11122@giftspace.vn"
              className="w-full pl-9 pr-4 py-2 text-xs rounded-xl bg-surface dark:bg-[#1d1419] border border-border dark:border-[#2d1e27] focus:outline-none focus:border-primary text-foreground placeholder:text-muted-foreground"
            />
          </div>
        </div>

        {/* Số điện thoại: phone */}
        <div className="space-y-1 text-left">
          <label className="text-[11px] font-semibold text-foreground/90">Số điện thoại</label>
          <div className="relative">
            <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
            <input
              name="phone"
              type="tel"
              defaultValue="0789496755"
              placeholder="0789496755"
              className="w-full pl-9 pr-4 py-2 text-xs rounded-xl bg-surface dark:bg-[#1d1419] border border-border dark:border-[#2d1e27] focus:outline-none focus:border-primary text-foreground placeholder:text-muted-foreground"
            />
          </div>
        </div>

        {/* Mật khẩu: password */}
        <div className="space-y-1 text-left">
          <label className="text-[11px] font-semibold text-foreground/90">Mật khẩu</label>
          <div className="relative">
            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
            <input
              name="password"
              type={showPassword ? "text" : "password"}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="w-full pl-9 pr-9 py-2 text-xs rounded-xl bg-surface dark:bg-[#1d1419] border border-border dark:border-[#2d1e27] focus:outline-none focus:border-primary text-foreground"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
            >
              {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            </button>
          </div>

          {/* Thanh đo độ mạnh mật khẩu */}
          {password && (
            <div className="pt-1 space-y-1">
              <div className="flex items-center justify-between text-[10px]">
                <span className="text-muted-foreground">Độ mạnh mật khẩu</span>
                <span className="text-primary font-bold">{strength.text}</span>
              </div>
              <div className="grid grid-cols-4 gap-1.5 h-1">
                {[1, 2, 3, 4].map((step) => (
                  <div
                    key={step}
                    className={`rounded-full h-full transition-colors ${
                      strength.score >= step
                        ? "bg-primary"
                        : "bg-muted dark:bg-[#2a1d25]"
                    }`}
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Xác nhận mật khẩu: confirmPassword */}
        <div className="space-y-1 text-left">
          <label className="text-[11px] font-semibold text-foreground/90">Xác nhận mật khẩu</label>
          <div className="relative">
            <RotateCcw className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
            <input
              name="confirmPassword"
              type="password"
              required
              defaultValue="password123"
              placeholder="••••••••••••"
              className="w-full pl-9 pr-4 py-2 text-xs rounded-xl bg-surface dark:bg-[#1d1419] border border-border dark:border-[#2d1e27] focus:outline-none focus:border-primary text-foreground"
            />
          </div>
        </div>

        {/* Checkbox điều khoản */}
        <div className="space-y-1.5 text-left pt-1">
          <label className="flex items-start gap-2 text-[11px] cursor-pointer">
            <input
              type="checkbox"
              checked={agreeTerms}
              onChange={(e) => setAgreeTerms(e.target.checked)}
              required
              className="mt-0.5 w-3.5 h-3.5 rounded accent-primary border-border"
            />
            <span className="text-muted-foreground leading-tight">
              Tôi đồng ý với{" "}
              <a href="#terms" className="text-foreground underline hover:text-primary">
                Điều khoản dịch vụ
              </a>{" "}
              và{" "}
              <a href="#privacy" className="text-foreground underline hover:text-primary">
                Chính sách bảo mật
              </a>{" "}
              của GiftSpace
            </span>
          </label>
        </div>

        {/* Nút Submit Đăng ký */}
        <button
          type="submit"
          disabled={isPending}
          className="w-full py-2.5 rounded-xl bg-primary text-primary-foreground text-xs font-bold hover:opacity-90 disabled:opacity-50 transition-opacity flex items-center justify-center gap-2 shadow-md shadow-primary/20 cursor-pointer pt-1"
        >
          {isPending ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Đang tạo tài khoản...</span>
            </>
          ) : (
            <>
              <CheckCircle2 className="w-4 h-4" />
              <span>Đăng ký & Tiếp tục thanh toán</span>
            </>
          )}
        </button>
      </form>

      {/* Quay lại form Đăng nhập */}
      <div className="pt-1 text-center text-xs text-muted-foreground flex items-center justify-center gap-1.5">
        <span>Đã có tài khoản?</span>
        <button
          type="button"
          onClick={() => setView("login")}
          className="text-primary font-bold hover:underline cursor-pointer"
        >
          Đăng nhập ngay
        </button>
      </div>
    </div>
  );
}