// frontend/src/components/layout/layout-shell.tsx
"use client";

import { usePathname } from "next/navigation";

export function LayoutShell({
  header,
  footer,
  children,
}: {
  header: React.ReactNode;
  footer: React.ReactNode;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isAdminRoute = pathname?.startsWith("/admin");

  if (isAdminRoute) {
    return <>{children}</>;
  }

  return (
    <>
      {header}
      <main className="flex-1 w-full">{children}</main>
      {footer}
    </>
  );
}