import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { AuthModal } from "@/features/auth/components/auth-modal";
import { MobileDemoModal } from "@/features/demo/components/mobile-demo-modal";

export const metadata: Metadata = {
  title: "GiftHub — Curated Digital Assets & Web Templates",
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
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <Header />
          <main className="flex-1 w-full">
            {children}
          </main>
          <Footer />

          {/* Các Global Modal */}
          <AuthModal />
          <MobileDemoModal />
        </ThemeProvider>
      </body>
    </html>
  );
}