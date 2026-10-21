// frontend/src/app/layout.tsx
import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { ConditionalShell } from "@/components/layout/conditional-shell";
import { AuthModal } from "@/features/auth/components/auth-modal";
import { MobileDemoModal } from "@/features/demo/components/mobile-demo-modal";
import { ConfirmModal } from "@/components/ui/confirm-modal";
import { ToastContainer } from "@/components/ui/toast-container";

export const metadata: Metadata = {
  title: "GiftSpace — Curated Digital Assets & Web Templates",
  description: "Explore a hand-crafted library of production-ready web demos and templates.",
};


export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <body className="min-h-screen flex flex-col bg-background text-foreground antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          <ConditionalShell header={<Header />} footer={<Footer />}>
            {children}
          </ConditionalShell>

          <AuthModal />
          <MobileDemoModal />
          <ConfirmModal />
          <ToastContainer />
        </ThemeProvider>
      </body>
    </html>
  );
}