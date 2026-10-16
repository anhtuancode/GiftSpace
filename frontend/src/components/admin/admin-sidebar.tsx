// frontend/src/components/admin/admin-sidebar.tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutGrid,
  Package,
  ShoppingBag,
  Users,
  Settings,
  LogOut,
  ShieldCheck,
} from "lucide-react";
import { User } from "@/features/auth/types";
import { logoutAction } from "@/features/auth/actions/get-current-user";

const MENU_ITEMS = [
  { label: "Tổng quan", href: "/admin", icon: LayoutGrid, exact: true },
  { label: "Sản phẩm", href: "/admin/assets", icon: Package },
  { label: "Đơn hàng", href: "/admin/orders", icon: ShoppingBag },
  { label: "Khách hàng", href: "/admin/users", icon: Users },
  { label: "Cài đặt", href: "/admin/settings", icon: Settings },
];

export function AdminSidebar({ user }: { user: User | null }) {
  const pathname = usePathname();

  const handleLogout = async () => {
    await logoutAction();
    window.location.href = "/";
  };

  return (
    <aside className="w-64 shrink-0 bg-[#fdf2f4] dark:bg-[#140e12] border-r border-[#f3dcdb] dark:border-[#2a1d25] flex flex-col justify-between min-h-screen sticky top-0 select-none">
      {/* Phần trên: Logo + Menu */}
      <div className="p-5 space-y-8">
        <Link href="/admin" className="flex items-center gap-2.5 px-1">
          <span className="font-serif text-2xl font-bold tracking-tight text-[#1c1917] dark:text-white">
            GiftSpace
          </span>
          <span className="px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase rounded-full bg-[#fce4e8] dark:bg-primary/20 text-primary">
            ADMIN
          </span>
        </Link>

        <div className="space-y-2">
          <p className="px-3 text-[10px] font-bold tracking-wider uppercase text-[#9a8c90]">
            ĐIỀU HƯỚNG CHÍNH
          </p>

          <nav className="space-y-1.5">
            {MENU_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = item.exact
                ? pathname === item.href
                : pathname?.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-semibold transition-all ${
                    isActive
                      ? "bg-primary text-white shadow-md shadow-primary/25"
                      : "text-[#575053] dark:text-neutral-300 hover:bg-[#fae5e8] dark:hover:bg-[#21171e] hover:text-[#1c1917]"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Phần dưới: Thẻ thông tin Admin & Đăng xuất */}
      <div className="p-4">
        <div className="flex items-center justify-between gap-2.5 p-3 rounded-2xl bg-white dark:bg-[#1c1419] border border-[#f3dcdb] dark:border-[#2a1d25] shadow-2xs">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#fce4e8] text-primary flex items-center justify-center shrink-0 font-bold text-xs overflow-hidden">
              {user?.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.name || "Admin"}
                  className="w-full h-full object-cover"
                />
              ) : (
                <ShieldCheck className="w-4 h-4" />
              )}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-[#1c1917] dark:text-white truncate">
                {user?.name || "Eleanor Vance"}
              </p>
              <p className="text-[10px] text-[#8c7e83] truncate">Super Admin</p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            title="Đăng xuất"
            className="p-1.5 rounded-lg text-[#8c7e83] hover:text-primary hover:bg-[#fff5f5] transition-colors cursor-pointer shrink-0"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}