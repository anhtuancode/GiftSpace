// src/components/layout/header.tsx
import Link from "next/link";
import { Suspense } from "react";
import { ThemeToggle } from "./theme-toggle";
import { UserNav } from "./user-nav";
import { getCurrentUser } from "@/features/auth/actions/get-current-user";
import { Sparkles, User as UserIcon } from "lucide-react";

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
    <header className="w-full bg-transparent border-b border-border/80 py-3.5 px-4 sm:px-8 sticky top-0 z-40 backdrop-blur-md">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Logo GiftHub */}
        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg border border-border bg-surface flex items-center justify-center text-primary/80 hover:text-primary transition-colors">
            <Sparkles className="w-4 h-4 fill-primary/30" />
          </div>
          <span className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-foreground">
            Gift<span className="font-sans font-normal text-foreground/90">Hub</span>
          </span>
        </Link>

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