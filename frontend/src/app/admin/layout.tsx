// frontend/src/app/admin/layout.tsx
import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/features/auth/actions/get-current-user";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { AdminTopbar } from "@/components/admin/admin-topbar";
import { AdminStatusFooter } from "@/components/admin/admin-status-footer";
import { AdminDock } from "@/components/admin/admin-dock"; // <-- IMPORT THÊM ADMIN DOCK

export const metadata: Metadata = {
  title: "GiftSpace Admin — Bảng điều khiển quản trị",
  description: "Hệ thống quản lý tài nguyên thiết kế, đơn hàng và khách hàng thời gian thực.",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
    apple: "/icons/giftspace-logo.svg",
  },
};

async function AdminAuthGuard({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();

  if (!user || user.role !== "ADMIN") {
    redirect("/");
  }

  return (
    <div className="min-h-screen w-full flex bg-[#fffafa] dark:bg-[#0f0b0e] dark:bg-[radial-gradient(ellipse_75%_420px_at_60%_0%,rgba(236,26,85,0.09)_0%,rgba(120,18,48,0.04)_45%,transparent_75%)] text-[#1c1917] dark:text-white antialiased">
      {/* 1. Sidebar bên trái (Tự ẩn khi bật chế độ dock) */}
      <AdminSidebar user={user} />

      {/* 2. Cột nội dung chính */}
      <div className="flex-1 flex flex-col min-w-0 pb-16">
        <AdminTopbar user={user} />

        <main className="flex-1 w-full max-w-7xl mx-auto px-6 sm:px-8 py-7 flex flex-col justify-between">
          <div className="w-full">{children}</div>
          <AdminStatusFooter />
        </main>
      </div>

      {/* 3. Thanh Dock nổi ở đáy màn hình (Tự hiện khi bật chế độ dock) */}
      <AdminDock />
    </div>
  );
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#fffafa] dark:bg-[#0f0b0e] text-xs text-[#78716c] dark:text-[#a89fa5]">
          Đang tải bảng điều khiển quản trị...
        </div>
      }
    >
      <AdminAuthGuard>{children}</AdminAuthGuard>
    </Suspense>
  );
}