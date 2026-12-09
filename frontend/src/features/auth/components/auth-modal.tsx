"use client";

import { useState, useActionState, useEffect } from "react";
import { useAuthModal } from "../store/use-auth-modal";
import { ForgotPasswordView } from "./forgot-password-view";
import { RegisterView } from "./register-view";
import { loginAction } from "../actions/login";
import { AuthState } from "../types";
import { X, Lock, Mail, Eye, EyeOff, LogIn, ShoppingBag, Loader2, AlertCircle, CheckCircle2 } from "lucide-react";
import { initiateOAuth } from "../utils/oauth";
import { BrandLogo } from "@/components/ui/brand-logo";

export function AuthModal() {
  const { isOpen, closeModal, selectedProduct, view, setView } = useAuthModal();
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  // Hook nhận kết quả từ Server Action
  const [state, formAction, isPending] = useActionState<AuthState | null, FormData>(
    loginAction,
    null
  );

  // Tự động đóng modal và điều hướng theo Role khi đăng nhập thành công
  useEffect(() => {
    if (state?.success) {
      const targetUrl = state.user?.role === "ADMIN" ? "/admin" : null;
      const timer = setTimeout(() => {
        closeModal();
        if (targetUrl) {
          window.location.href = targetUrl;
        } else {
          window.location.reload();
        }
      }, 600);
      return () => clearTimeout(timer);
    }
  }, [state, closeModal]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="fixed inset-0" onClick={closeModal} />

      {/* Modal Card - Nền trắng sáng tinh tế ở Light mode, mận đen ở Dark mode */}
      <div className="relative w-full max-w-md bg-white dark:bg-[#161014] border border-border dark:border-[#2a1d25] rounded-3xl p-6 sm:p-7 shadow-2xl z-10 space-y-4 animate-in zoom-in-95 duration-200 overflow-hidden text-foreground">

        {/* Nút X đóng popup */}
        <button
          onClick={closeModal}
          className="absolute top-5 right-5 w-8 h-8 rounded-full border border-border/80 dark:border-[#2d1e27] bg-surface dark:bg-[#1d1419] flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-surface-hover transition-colors cursor-pointer"
          aria-label="Đóng"
        >
          <X className="w-4 h-4" />
        </button>

        {view === "forgot-password" && <ForgotPasswordView />}
        {view === "register" && <RegisterView />}

        {view === "login" && (
          <div className="space-y-4">
            {/* Header */}
            <div className="text-center space-y-2 pt-1">
              <div className="flex justify-center pb-1">
                <BrandLogo href="" size="sm" />
              </div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-primary/20 bg-primary/5 dark:bg-[#251720] text-primary text-xs font-semibold">
                <Lock className="w-3 h-3" />
                <span>Xác thực tài khoản</span>
              </div>

              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
                Đăng nhập để tiếp tục
              </h2>

              <p className="text-xs text-muted-foreground max-w-xs mx-auto leading-relaxed">
                Vui lòng đăng nhập hoặc tạo tài khoản GiftSpace để kích hoạt bản quyền, nhận source code và hóa đơn VAT.
              </p>
            </div>

            {/* Mini Box sản phẩm đang mua */}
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

            {/* Social Logins */}
            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={() => initiateOAuth("google")}
                className="w-full py-2.5 px-4 rounded-xl border border-border dark:border-[#2d1e27] bg-surface dark:bg-[#1d1419] hover:bg-surface-hover dark:hover:bg-[#261b22] text-xs font-semibold flex items-center justify-center gap-2.5 transition-colors cursor-pointer shadow-2xs"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                </svg>
                <span>Tiếp tục với Google</span>
              </button>

              <button
                type="button"
                onClick={() => initiateOAuth("github")}
                className="w-full py-2.5 px-4 rounded-xl border border-border dark:border-[#2d1e27] bg-surface dark:bg-[#1d1419] hover:bg-surface-hover dark:hover:bg-[#261b22] text-xs font-semibold flex items-center justify-center gap-2.5 transition-colors cursor-pointer shadow-2xs"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
                </svg>
                <span>Tiếp tục với GitHub</span>
              </button>
            </div>

            {/* Divider */}
            <div className="relative flex items-center justify-center py-0.5">
              <div className="w-full border-t border-border/80 dark:border-[#2d1e27]" />
              <span className="absolute px-3 bg-white dark:bg-[#161014] text-[11px] text-muted-foreground whitespace-nowrap">
                hoặc đăng nhập bằng Email
              </span>
            </div>

            {/* Thông báo kết quả từ Backend */}
            {state?.message && (
              <div
                className={`p-3 rounded-xl text-xs flex items-center gap-2 border transition-all ${state.success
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

            {/* Form */}
            <form action={formAction} className="space-y-3.5">
              <div className="space-y-1 text-left">
                <label className="text-[11px] font-semibold text-foreground/90">Email của bạn</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                  <input
                    name="email"
                    type="email"
                    required
                    placeholder="name@example.com"
                    className="w-full pl-9 pr-4 py-2.5 text-xs rounded-xl bg-surface dark:bg-[#1d1419] border border-border dark:border-[#2d1e27] focus:outline-none focus:border-primary text-foreground placeholder:text-muted-foreground"
                  />
                </div>
              </div>

              <div className="space-y-1 text-left">
                <label className="text-[11px] font-semibold text-foreground/90">Mật khẩu</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                  <input
                    name="password"
                    type={showPassword ? "text" : "password"}
                    required
                    placeholder="••••••••••••"
                    className="w-full pl-9 pr-9 py-2.5 text-xs rounded-xl bg-surface dark:bg-[#1d1419] border border-border dark:border-[#2d1e27] focus:outline-none focus:border-primary text-foreground"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs pt-0.5">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-3.5 h-3.5 rounded accent-primary border-border"
                  />
                  <span className="text-muted-foreground text-[11px]">Ghi nhớ đăng nhập</span>
                </label>
                <button
                  type="button"
                  onClick={() => setView("forgot-password")}
                  className="text-muted-foreground hover:text-primary transition-colors text-[11px] cursor-pointer"
                >
                  Quên mật khẩu?
                </button>
              </div>

              <button
                type="submit"
                disabled={isPending}
                className="w-full py-2.5 rounded-xl bg-primary text-primary-foreground text-xs font-bold hover:opacity-90 disabled:opacity-50 transition-opacity flex items-center justify-center gap-2 shadow-md shadow-primary/20 cursor-pointer"
              >
                {isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Đang kết nối backend...</span>
                  </>
                ) : (
                  <>
                    <LogIn className="w-4 h-4" />
                    <span>Đăng nhập & Tiếp tục thanh toán</span>
                  </>
                )}
              </button>
            </form>

            <div className="pt-1 text-center text-xs text-muted-foreground flex items-center justify-center gap-1.5 flex-wrap">
              <span>Chưa có tài khoản?</span>
              <button
                type="button"
                onClick={() => setView("register")}
                className="text-primary font-bold hover:underline cursor-pointer"
              >
                Đăng ký ngay
              </button>
              <span className="text-[10px] bg-primary/10 text-primary font-bold px-2 py-0.5 rounded-full">
                -10% đơn đầu
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}