// src/components/layout/user-nav.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import { useAuthModal } from "@/features/auth/store/use-auth-modal";
import { logoutAction } from "@/features/auth/actions/get-current-user";
import { User } from "@/features/auth/types";
import { User as UserIcon, LogOut, ShieldCheck, UserCheck, ChevronRight } from "lucide-react";

interface UserNavProps {
  user: User | null;
}

export function UserNav({ user }: UserNavProps) {
  const { openModal } = useAuthModal();
  const [isOpen, setIsOpen] = useState(false);

  if (!user) {
    return (
      <button
        onClick={() => openModal()}
        className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-sm hover:opacity-90 transition-opacity cursor-pointer"
        aria-label="Đăng nhập"
        type="button"
      >
        <UserIcon className="w-4 h-4" />
      </button>
    );
  }

  const displayName = user.name || user.email.split("@")[0] || "User";
  const initial = displayName.charAt(0).toUpperCase();

  const handleLogout = async () => {
    await logoutAction();
    setIsOpen(false);
    window.location.href = "/";
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-8 h-8 rounded-full overflow-hidden border border-border flex items-center justify-center bg-primary text-primary-foreground font-bold text-xs shadow-sm hover:ring-2 hover:ring-primary/40 transition-all cursor-pointer"
        title={displayName}
        type="button"
      >
        {user.avatar ? (
          <img src={user.avatar} alt={displayName} className="w-full h-full object-cover" />
        ) : (
          <span>{initial}</span>
        )}
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-white dark:bg-[#181216] border border-border dark:border-[#2a1d25] p-2 shadow-2xl z-50 text-xs animate-in fade-in zoom-in-95 duration-150">
            {/* Nhấp vào họ tên sẽ chuyển sang /profile */}
            <Link
              href="/profile"
              onClick={() => setIsOpen(false)}
              className="flex items-center justify-between p-2.5 rounded-xl hover:bg-surface-hover dark:hover:bg-[#231920] transition-colors border-b border-border/60 dark:border-[#2a1d25] cursor-pointer group"
            >
              <div className="min-w-0 pr-2">
                <div className="flex items-center gap-1.5">
                  <p className="font-bold text-foreground truncate group-hover:text-primary transition-colors">
                    {displayName}
                  </p>
                  {user.role === "ADMIN" ? (
                    <span className="inline-flex items-center gap-0.5 text-[9px] font-bold px-1.5 py-0.2 rounded-full bg-amber-500/10 text-amber-500 border border-amber-500/20">
                      <ShieldCheck className="w-2.5 h-2.5" /> ADMIN
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-0.5 text-[9px] font-medium px-1.5 py-0.2 rounded-full bg-primary/10 text-primary">
                      <UserCheck className="w-2.5 h-2.5" /> USER
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-muted-foreground truncate mt-0.5">{user.email}</p>
              </div>
              <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-transform group-hover:translate-x-0.5 shrink-0" />
            </Link>

            <div className="py-1 space-y-0.5">
              {user.role === "ADMIN" && (
                <Link
                  href="/admin"
                  onClick={() => setIsOpen(false)}
                  className="w-full px-3 py-2 rounded-xl text-primary hover:bg-primary/10 flex items-center gap-2 transition-colors cursor-pointer text-left font-semibold"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Trang quản trị Admin</span>
                </Link>
              )}
              <button
                type="button"
                onClick={handleLogout}
                className="w-full px-3 py-2 rounded-xl text-red-500 hover:bg-red-500/10 flex items-center gap-2 transition-colors cursor-pointer text-left font-medium"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Đăng xuất</span>
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}