// src/components/layout/header.tsx
import { Suspense } from "react";
import { ThemeToggle } from "./theme-toggle";
import { UserNav } from "./user-nav";
import { getCurrentUser } from "@/features/auth/actions/get-current-user";
import { BrandLogo } from "@/components/ui/brand-logo";

// Component con chịu trách nhiệm lấy User từ Cookie/Backend
async function UserNavWrapper() {
  const user = await getCurrentUser();
  return <UserNav user={user} />;
}

// Fallback hiển thị trong vài mili-giây khi stream dữ liệu
function UserNavSkeleton() {
  return (
    <div className="w-8 h-8 rounded-full bg-primary/20 animate-pulse" />
  );
}

export function Header() {
  return (
    <header className="w-full bg-background/85 border-b border-border/80 py-3.5 px-4 sm:px-8 sticky top-0 z-40 backdrop-blur-md">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Logo GiftSpace */}
        <BrandLogo href="/" size="md" />

        {/* Cụm nút bên phải */}
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <Suspense fallback={<UserNavSkeleton />}>
            <UserNavWrapper />
          </Suspense>
        </div>
      </div>
    </header>
  );
}