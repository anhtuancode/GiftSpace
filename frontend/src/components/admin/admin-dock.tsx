// frontend/src/components/admin/admin-dock.tsx
"use client";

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
  ChevronUp,
  Search,
} from "lucide-react";
import { useAdminNav } from "@/features/admin/store/use-admin-nav";

const DOCK_ITEMS = [
  { label: "Trang chủ", href: "/", icon: Home, exact: true },
  { label: "Tổng quan", href: "/admin", icon: LayoutGrid, exact: true },
  { label: "Sản phẩm", href: "/admin/assets", icon: Package },
  { label: "Đơn hàng", href: "/admin/orders", icon: ShoppingBag },
  { label: "Mã giảm giá", href: "/admin/coupons", icon: Ticket },
  { label: "Khách hàng", href: "/admin/users", icon: Users },
  { label: "Cài đặt", href: "/admin/settings", icon: Settings },
];

export function AdminDock() {
  const pathname = usePathname();
  const { mode, setMode } = useAdminNav();

  // Chỉ hiển thị khi đang ở chế độ dock
  if (mode !== "dock") return null;

  return (
    <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 flex flex-col items-center animate-in slide-in-from-bottom-5 duration-200">
      {/* Nút mũi tên nhỏ phía trên để chuyển ngược về Sidebar (Giống ảnh 2) */}
      <button
        type="button"
        onClick={() => setMode("sidebar")}
        title="Quay lại Sidebar bên trái"
        className="mb-1.5 p-1 rounded-full bg-white/90 dark:bg-[#181216]/90 border border-[#f3dcdb] dark:border-[#2a1d25] shadow-sm hover:scale-110 text-[#78716c] dark:text-[#a89fa5] hover:text-primary transition-all cursor-pointer"
      >
        <ChevronUp className="w-3.5 h-3.5" />
      </button>

      {/* Thân Dock nổi bo tròn */}
      <div className="flex items-center gap-1.5 p-1.5 rounded-2xl bg-white/90 dark:bg-[#181216]/90 border border-[#f3dcdb] dark:border-[#2a1d25] backdrop-blur-md shadow-xl ring-1 ring-black/5">
        {/* Nút tìm kiếm nhanh */}
        <button
          type="button"
          onClick={() => {
            const searchInput = document.querySelector<HTMLInputElement>("header input[type='text']");
            searchInput?.focus();
          }}
          className="p-2.5 rounded-xl text-[#78716c] dark:text-[#a89fa5] hover:text-[#1c1917] dark:hover:text-white hover:bg-[#fdf2f4] dark:hover:bg-[#251821] transition-colors cursor-pointer"
          title="Tìm kiếm (⌘K)"
        >
          <Search className="w-4 h-4" />
        </button>

        <div className="h-5 w-[1px] bg-[#f3dcdb] dark:bg-[#2a1d25] mx-0.5" />

        {/* Các nút điều hướng */}
        {DOCK_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = item.exact
            ? pathname === item.href
            : pathname?.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              title={item.label}
              className={`relative p-2.5 rounded-xl transition-all ${
                isActive
                  ? "bg-primary text-white shadow-sm shadow-primary/25 scale-105"
                  : "text-[#575053] dark:text-neutral-300 hover:text-primary hover:bg-[#fdf2f4] dark:hover:bg-[#251821]"
              }`}
            >
              <Icon className="w-4 h-4" />
              {/* Chấm tròn nhỏ dưới icon đang active */}
              {isActive && (
                <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-primary ring-2 ring-white dark:ring-[#181216]" />
              )}
            </Link>
          );
        })}
      </div>
    </div>
  );
}