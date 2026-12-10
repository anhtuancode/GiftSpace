// src/features/auth/components/forgot-password-view.tsx
"use client";

import { useState, FormEvent } from "react";
import { useAuthModal } from "@/features/auth/store/use-auth-modal";
import {
  forgotPasswordAction,
  resetPasswordAction,
} from "@/features/auth/actions/password-reset";
import { useToast } from "@/features/common/store/use-toast";
import {
  KeyRound,
  Mail,
  Send,
  ArrowLeft,
  ShoppingBag,
  Lock,
  Loader2,
  CheckCircle2,
} from "lucide-react";

export function ForgotPasswordView() {
  const { selectedProduct, setView } = useAuthModal();
  const { showToast } = useToast();

  const [step, setStep] = useState<"request" | "reset">("request");
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleRequestReset = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setInfoMessage(null);

    if (!email.trim()) {
      setErrorMessage("Vui lòng nhập email đã đăng ký.");
      return;
    }

    setSubmitting(true);
    const res = await forgotPasswordAction(email);
    setSubmitting(false);

    if (!res.success) {
      setErrorMessage(res.message);
      return;
    }

    setInfoMessage(res.message);
    if (res.devResetToken) {
      setToken(res.devResetToken);
    }
    showToast("Đã gửi yêu cầu khôi phục mật khẩu!", "success");
    setStep("reset");
  };

  const handleResetPassword = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (newPassword !== confirmPassword) {
      setErrorMessage("Mật khẩu mới và xác nhận mật khẩu không khớp.");
      return;
    }

    setSubmitting(true);
    const res = await resetPasswordAction({
      token: token.trim(),
      newPassword,
      confirmPassword,
    });
    setSubmitting(false);

    if (!res.success) {
      setErrorMessage(res.message);
      return;
    }

    showToast(res.message || "Đặt lại mật khẩu thành công!", "success");
    setView("login");
  };

  return (
    <div className="space-y-4 text-foreground">
      {/* 1. Header */}
      <div className="text-center space-y-2 pt-1">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-badge-border bg-badge-bg text-badge-text text-xs font-semibold">
          <KeyRound className="w-3.5 h-3.5 text-primary" />
          <span>Khôi phục tài khoản</span>
        </div>

        <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
          {step === "request" ? "Quên mật khẩu?" : "Đặt lại mật khẩu mới"}
        </h2>

        <p className="text-xs text-muted-foreground max-w-xs mx-auto leading-relaxed">
          {step === "request"
            ? "Nhập địa chỉ email đã đăng ký tài khoản. Chúng tôi sẽ cấp mã khôi phục có hiệu lực 15 phút."
            : "Nhập mã xác thực nhận được qua email và thiết lập mật khẩu mới cho tài khoản của bạn."}
        </p>
      </div>

      {/* 2. Mini Box sản phẩm đang chọn */}
      {selectedProduct && (
        <div className="flex items-center gap-3 p-3 rounded-2xl bg-surface-elevated border border-border-elevated text-left">
          <div className="w-9 h-9 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0">
            <ShoppingBag className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold truncate text-foreground">
              {selectedProduct.title}
            </p>
            <p className="text-[11px] text-muted-foreground leading-tight">
              Đơn hàng vẫn được lưu an toàn trong quá trình khôi phục.
            </p>
          </div>
        </div>
      )}

      {infoMessage && (
        <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-300 text-xs flex items-start gap-2 text-left">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{infoMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs text-left">
          {errorMessage}
        </div>
      )}

      {/* 3. Form */}
      {step === "request" ? (
        <form onSubmit={handleRequestReset} className="space-y-3.5">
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
                className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl bg-surface-recessed border border-border focus:outline-none focus:border-primary text-foreground placeholder:text-muted-foreground"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 rounded-xl bg-primary text-primary-foreground text-xs font-bold hover:opacity-90 disabled:opacity-50 transition-opacity flex items-center justify-center gap-2 shadow-md shadow-primary/20 cursor-pointer"
          >
            {submitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
            <span>Gửi mã đặt lại mật khẩu</span>
          </button>
        </form>
      ) : (
        <form onSubmit={handleResetPassword} className="space-y-3">
          <div className="space-y-1 text-left">
            <label className="text-xs font-semibold text-foreground/90">
              Mã khôi phục (Reset Token)
            </label>
            <input
              type="text"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Dán mã khôi phục từ email / console..."
              required
              className="w-full px-3.5 py-2.5 text-xs font-mono rounded-xl bg-surface-recessed border border-border focus:outline-none focus:border-primary text-foreground placeholder:text-muted-foreground"
            />
          </div>

          <div className="space-y-1 text-left">
            <label className="text-xs font-semibold text-foreground/90">
              Mật khẩu mới
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Tối thiểu 6 ký tự"
                minLength={6}
                required
                className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl bg-surface-recessed border border-border focus:outline-none focus:border-primary text-foreground placeholder:text-muted-foreground"
              />
            </div>
          </div>

          <div className="space-y-1 text-left">
            <label className="text-xs font-semibold text-foreground/90">
              Xác nhận mật khẩu mới
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Nhập lại mật khẩu mới"
                minLength={6}
                required
                className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl bg-surface-recessed border border-border focus:outline-none focus:border-primary text-foreground placeholder:text-muted-foreground"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 rounded-xl bg-primary text-primary-foreground text-xs font-bold hover:opacity-90 disabled:opacity-50 transition-opacity flex items-center justify-center gap-2 shadow-md shadow-primary/20 cursor-pointer"
          >
            {submitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <KeyRound className="w-4 h-4" />
            )}
            <span>Xác nhận đổi mật khẩu</span>
          </button>

          <button
            type="button"
            onClick={() => setStep("request")}
            className="w-full text-[11px] text-muted-foreground hover:text-foreground underline cursor-pointer"
          >
            Gửi lại mã cho email khác
          </button>
        </form>
      )}

      {/* 4. Footer Modal */}
      <div className="space-y-2 pt-1 text-center">
        <button
          type="button"
          onClick={() => setView("login")}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Quay lại Đăng nhập</span>
        </button>
      </div>
    </div>
  );
}
