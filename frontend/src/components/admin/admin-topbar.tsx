// frontend/src/components/admin/admin-topbar.tsx
"use client";

import { Search, Bell, User as UserIcon } from "lucide-react";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { User } from "@/features/auth/types";

export function AdminTopbar({ user }: { user: User | null }) {
  return (
    <header className="w-full px-8 py-4 flex items-center justify-between gap-4 border-b border-[#f5e4e6] dark:border-[#22181e] bg-[#fffafa]/85 dark:bg-[#0f0b0e]/85 backdrop-blur-md sticky top-0 z-30">
      {/* Thanh tìm kiếm kèm phím tắt ⌘K */}
      <div className="relative w-full max-w-md">
        <Search className="w-4 h-4 text-[#9a8c90] absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Tìm kiếm tài nguyên, đơn hàng..."
          className="w-full pl-10 pr-12 py-2 text-xs rounded-xl bg-white dark:bg-[#181216] border border-[#f2d9dc] dark:border-[#2a1d24] focus:outline-none focus:border-primary text-[#1c1917] dark:text-white placeholder:text-[#9a8c90] shadow-2xs"
        />
        <kbd className="absolute right-2.5 top-1/2 -translate-y-1/2 px-1.5 py-0.5 text-[10px] font-semibold text-[#8c7e83] bg-[#fdf2f4] dark:bg-[#22181e] rounded-md border border-[#f2d9dc] dark:border-[#32232b]">
          ⌘K
        </kbd>
      </div>

      {/* Cụm trạng thái & tài khoản góc phải */}
      <div className="flex items-center gap-3.5">
        <div className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#fdf2f4] dark:bg-[#1b1318] border border-[#f3dcdb] dark:border-[#2e2028] text-[11px] font-semibold text-[#443c3f] dark:text-[#e6dce1]">
          <span className="w-2 h-2 rounded-full bg-emerald-500 dark:bg-[#f47296] animate-pulse" />
          <span>Hệ thống hoạt động</span>
        </div>

        <div className="h-4 w-[1px] bg-[#f3dcdb] dark:bg-[#2a1d24] hidden sm:block" />

        <button
          type="button"
          className="relative p-2 rounded-full text-[#575053] dark:text-[#d4ccd1] hover:bg-[#fdf2f4] dark:hover:bg-[#22181e] transition-colors cursor-pointer"
          aria-label="Thông báo"
        >
          <Bell className="w-4 h-4" />
          <span className="w-2 h-2 rounded-full bg-primary absolute top-1.5 right-1.5 ring-2 ring-white dark:ring-[#0f0b0e]" />
        </button>

        <ThemeToggle />

        <div className="w-8 h-8 rounded-full bg-[#9f1239] dark:bg-[#ec1a55] text-white flex items-center justify-center text-xs font-bold shadow-xs overflow-hidden">
          {user?.avatar ? (
            <img src={user.avatar} alt="Admin" className="w-full h-full object-cover" />
          ) : (
            <UserIcon className="w-4 h-4" />
          )}
        </div>
      </div>
    </header>
  );
}