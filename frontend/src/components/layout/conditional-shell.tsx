// frontend/src/components/layout/conditional-shell.tsx
"use client";

import { usePathname } from "next/navigation";

interface ConditionalShellProps {
  header: React.ReactNode;
  footer: React.ReactNode;
  children: React.ReactNode;
}

export function ConditionalShell({
  header,
  footer,
  children, 
}: ConditionalShellProps) {
  const pathname = usePathname();
  const isAdminPage = pathname?.startsWith("/admin");

  // Nếu đang ở bất kỳ trang /admin nào -> Chỉ render nội dung của AdminLayout
  if (isAdminPage) {
    return <>{children}</>;
  }

  // Nếu ở trang khách hàng -> Render đầy đủ Header và Footer
  return (
    <>
      {header}
      <main className="flex-1 w-full">{children}</main>
      {footer}
    </>
  );
}