// frontend/src/components/admin/admin-sidebar.tsx
"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutGrid,
  Package,
  ShoppingBag,
  Users,
  Ticket,
  Settings,
  Home,
  LogOut,
  ShieldAlert,
  PanelBottom,
} from "lucide-react";
import { User } from "@/features/auth/types";
import { logoutAction } from "@/features/auth/actions/get-current-user";
import { useAdminNav } from "@/features/admin/store/use-admin-nav";
import { BrandLogo } from "@/components/ui/brand-logo";

export const ADMIN_NAV_ITEMS = [
  { label: "Tổng quan", href: "/admin", icon: LayoutGrid, exact: true },
  { label: "Sản phẩm", href: "/admin/assets", icon: Package },
  { label: "Đơn hàng", href: "/admin/orders", icon: ShoppingBag },
  { label: "Mã giảm giá", href: "/admin/coupons", icon: Ticket },
  { label: "Khách hàng", href: "/admin/users", icon: Users },
  { label: "Cài đặt", href: "/admin/settings", icon: Settings },
];

export function AdminSidebar({ user }: { user: User | null }) {
  const pathname = usePathname();
  const { mode, setMode } = useAdminNav();

  useEffect(() => {
    const saved = localStorage.getItem("admin_nav_mode") as "sidebar" | "dock";
    if (saved) setMode(saved);
  }, [setMode]);

  const handleLogout = async () => {
    await logoutAction();
    window.location.href = "/";
  };

  // Nếu đang bật chế độ Dock thì ẩn Sidebar đi hoàn toàn
  if (mode === "dock") return null;

  return (
    <aside className="w-64 shrink-0 bg-[#fdf2f4] dark:bg-[#120d10] border-r border-[#f3dcdb] dark:border-[#241a20] flex flex-col justify-between min-h-screen sticky top-0 select-none z-30 transition-all duration-200">
      {/* Top: Logo & Nav items */}
      <div className="p-5 space-y-7">
        <div className="px-1">
          <BrandLogo href="/admin" size="sm" badge="ADMIN" />
        </div>

        <div className="space-y-2">
          <p className="px-3 text-[10px] font-bold tracking-wider uppercase text-[#9a8c90] dark:text-[#7f7178]">
            ĐIỀU HƯỚNG CHÍNH
          </p>

          <nav className="space-y-1">
            {ADMIN_NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = item.exact
                ? pathname === item.href
                : pathname?.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-medium transition-all ${
                    isActive
                      ? "bg-primary dark:bg-[#271920] dark:border dark:border-[#3d2531] text-white shadow-sm font-semibold"
                      : "text-[#575053] dark:text-[#b6aab0] hover:bg-[#fae5e8] dark:hover:bg-[#1e151a] hover:text-[#1c1917] dark:hover:text-white"
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? "dark:text-[#f47296]" : ""}`} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Bottom: Profile card + Nút Chuyển sang Dock + Đăng xuất */}
      <div className="p-4 space-y-2.5">
        {/* User Card */}
        <div className="flex items-center justify-between gap-2.5 p-3 rounded-2xl bg-white dark:bg-[#181216] border border-[#f3dcdb] dark:border-[#2a1d24] shadow-2xs">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#fce4e8] dark:bg-[#2a1721] dark:border dark:border-[#422331] text-primary dark:text-[#f47296] flex items-center justify-center shrink-0 font-bold text-xs overflow-hidden">
              {user?.avatar ? (
                <img src={user.avatar} alt={user.name || "Admin"} className="w-full h-full object-cover" />
              ) : (
                <ShieldAlert className="w-4 h-4" />
              )}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-[#1c1917] dark:text-white truncate">
                {user?.name || "Studio Aurora"}
              </p>
              <p className="text-[10px] text-[#8c7e83] truncate">{user?.email || "Admin"}</p>
            </div>
          </div>
        </div>

        {/* Nút quay lại Trang chủ Storefront */}
        <Link
          href="/"
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[#575053] dark:text-[#c8bec3] bg-white/60 dark:bg-[#181216] hover:bg-white dark:hover:bg-[#22181e] border border-[#f3dcdb] dark:border-[#2a1d24] transition-colors cursor-pointer"
        >
          <Home className="w-4 h-4 text-primary dark:text-[#f47296]" />
          <span>Về trang chủ</span>
        </Link>

        {/* Nút bấm chuyển sang Dock */}
        <button
          type="button"
          onClick={() => setMode("dock")}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[#575053] dark:text-[#c8bec3] bg-white/60 dark:bg-[#181216] hover:bg-white dark:hover:bg-[#22181e] border border-[#f3dcdb] dark:border-[#2a1d24] transition-colors cursor-pointer"
        >
          <PanelBottom className="w-4 h-4 text-primary dark:text-[#f47296]" />
          <span>Chuyển sang Dock</span>
        </button>

        {/* Nút Đăng xuất */}
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 border border-transparent hover:border-red-200 dark:hover:border-red-500/30 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Đăng xuất</span>
        </button>
      </div>
    </aside>
  );
}