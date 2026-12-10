// frontend/src/app/reset-password/page.tsx
"use client";

import { Suspense, useState, FormEvent } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { KeyRound, Lock, Loader2, ArrowLeft, CheckCircle2 } from "lucide-react";
import { resetPasswordAction } from "@/features/auth/actions/password-reset";
import { useToast } from "@/features/common/store/use-toast";

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { showToast } = useToast();

  const initialToken = searchParams.get("token") || "";
  const [token, setToken] = useState(initialToken);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (newPassword !== confirmPassword) {
      setError("Mật khẩu mới và xác nhận mật khẩu không khớp.");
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
      setError(res.message);
      return;
    }

    setDone(true);
    showToast("Đặt lại mật khẩu thành công!", "success");
    setTimeout(() => router.push("/"), 1500);
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="bg-surface border border-border-elevated rounded-3xl p-7 shadow-xs space-y-5 text-xs text-foreground">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-badge-bg border border-badge-border text-primary flex items-center justify-center mx-auto">
            {done ? (
              <CheckCircle2 className="w-6 h-6 text-emerald-600 dark:text-[#f47296]" />
            ) : (
              <KeyRound className="w-6 h-6" />
            )}
          </div>
          <h1 className="text-xl font-bold text-foreground">
            {done ? "Đổi mật khẩu thành công" : "Đặt lại mật khẩu GiftSpace"}
          </h1>
          <p className="text-muted-foreground">
            {done
              ? "Đang chuyển hướng về trang chủ để bạn đăng nhập..."
              : "Nhập mật khẩu mới cho tài khoản của bạn."}
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400">
            {error}
          </div>
        )}

        {!done && (
          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div className="space-y-1">
              <label className="font-semibold block text-foreground">Mã khôi phục (Token)</label>
              <input
                type="text"
                required
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="Nhập mã khôi phục..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-surface-recessed border border-border font-mono text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
              />
            </div>

            <div className="space-y-1">
              <label className="font-semibold block text-foreground">Mật khẩu mới</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Tối thiểu 6 ký tự"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-surface-recessed border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="font-semibold block text-foreground">Xác nhận mật khẩu mới</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Nhập lại mật khẩu mới"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-surface-recessed border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 rounded-xl bg-primary text-primary-foreground font-bold hover:opacity-90 disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-primary/25"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>Cập nhật mật khẩu</span>
            </button>
          </form>
        )}

        <div className="text-center pt-2">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-primary font-semibold hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Về trang chủ</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] flex items-center justify-center text-xs text-muted-foreground">
          <Loader2 className="w-5 h-5 animate-spin text-primary mr-2" />
          <span>Đang tải...</span>
        </div>
      }
    >
      <ResetPasswordForm />
    </Suspense>
  );
}
