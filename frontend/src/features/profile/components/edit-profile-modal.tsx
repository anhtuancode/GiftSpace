// frontend/src/features/profile/components/edit-profile-modal.tsx
"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Edit3, X, Loader2, User, Phone, Image as ImageIcon, Lock } from "lucide-react";
import { updateProfileAction } from "@/features/profile/actions/profile.actions";
import { useToast } from "@/features/common/store/use-toast";

interface EditProfileButtonProps {
  user: {
    name?: string | null;
    phone?: string | null;
    avatar?: string | null;
    email: string;
  };
}

export function EditProfileButton({ user }: EditProfileButtonProps) {
  const router = useRouter();
  const { showToast } = useToast();

  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState(user.name || "");
  const [phone, setPhone] = useState(user.phone || "");
  const [avatar, setAvatar] = useState(user.avatar || "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleOpen = () => {
    setName(user.name || "");
    setPhone(user.phone || "");
    setAvatar(user.avatar || "");
    setCurrentPassword("");
    setNewPassword("");
    setErrorMsg(null);
    setIsOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (newPassword && newPassword.length < 6) {
      setErrorMsg("Mật khẩu mới phải có ít nhất 6 ký tự.");
      return;
    }

    const payload: {
      name?: string;
      phone?: string;
      avatar?: string;
      currentPassword?: string;
      password?: string;
    } = {
      name: name.trim() || undefined,
      phone: phone.trim() || undefined,
      avatar: avatar.trim() || undefined,
    };

    if (newPassword) {
      payload.currentPassword = currentPassword;
      payload.password = newPassword;
    }

    setSubmitting(true);
    const res = await updateProfileAction(payload);
    setSubmitting(false);

    if (!res.success) {
      setErrorMsg(res.message || "Cập nhật hồ sơ thất bại.");
      showToast(res.message || "Cập nhật hồ sơ thất bại.", "error");
      return;
    }

    showToast("Đã cập nhật thông tin hồ sơ thành công!", "success");
    setIsOpen(false);
    router.refresh();
  };

  return (
    <>
      <button
        type="button"
        onClick={handleOpen}
        className="px-4 py-2 rounded-xl border border-border-elevated bg-surface-elevated hover:bg-surface-elevated-hover text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer"
      >
        <Edit3 className="w-3.5 h-3.5" />
        <span>Chỉnh sửa hồ sơ</span>
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
          <div className="w-full max-w-md bg-surface border border-border-elevated rounded-3xl p-6 shadow-2xl space-y-5 text-xs text-foreground">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold">Chỉnh sửa hồ sơ cá nhân</h2>
                <p className="text-[11px] text-muted-foreground">{user.email}</p>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-xl bg-surface-elevated border border-border-elevated hover:bg-surface-elevated-hover text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div className="space-y-1">
                <label className="font-semibold block">Họ và tên</label>
                <div className="relative">
                  <User className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Nguyễn Văn A"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-surface-recessed border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-semibold block">Số điện thoại Zalo</label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0901234567"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-surface-recessed border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-semibold block">URL Ảnh đại diện</label>
                <div className="relative">
                  <ImageIcon className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="url"
                    value={avatar}
                    onChange={(e) => setAvatar(e.target.value)}
                    placeholder="https://..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-surface-recessed border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-border/70 space-y-3">
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  Đổi mật khẩu (tùy chọn)
                </p>

                <div className="relative">
                  <Lock className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Mật khẩu hiện tại"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-surface-recessed border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
                  />
                </div>

                <div className="relative">
                  <Lock className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Mật khẩu mới (tối thiểu 6 ký tự)"
                    minLength={6}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-surface-recessed border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-border/70">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="px-4 py-2 rounded-xl border border-border-elevated bg-surface-elevated font-semibold hover:bg-surface-elevated-hover cursor-pointer transition-colors"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl bg-primary text-primary-foreground font-bold hover:opacity-90 disabled:opacity-50 inline-flex items-center gap-1.5 cursor-pointer shadow-md shadow-primary/25"
                >
                  {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Lưu thay đổi</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
