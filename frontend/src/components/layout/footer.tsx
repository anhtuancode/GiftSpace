// src/components/layout/footer.tsx
import Link from "next/link";
import { Code2, Compass, Globe, Palette } from "lucide-react";
import { BrandLogo } from "@/components/ui/brand-logo";

export function Footer() {
  return (
    <footer className="w-full border-t border-border/70 bg-transparent py-8 px-4 sm:px-8 mt-20 text-xs text-muted-foreground">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6 text-center sm:text-left">
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <BrandLogo href="/" size="sm" />
          <span className="hidden sm:inline text-border">•</span>
          <p>© 2026 GiftSpace. All rights reserved.</p>
        </div>
        
        <div className="flex flex-wrap items-center justify-center gap-6">
          <Link href="/privacy" className="hover:text-foreground transition-colors">Privacy Policy</Link>
          <Link href="/terms" className="hover:text-foreground transition-colors">Terms of Service</Link>
          <Link href="/license" className="hover:text-foreground transition-colors">License Guidelines</Link>
          <Link href="/support" className="hover:text-foreground transition-colors">Support</Link>
        </div>

        {/* 4 Icon góc phải dưới cùng */}
        <div className="flex items-center gap-4 text-muted-foreground">
          <Link href="#" className="hover:text-foreground transition-colors"><Code2 className="w-4 h-4" /></Link>
          <Link href="#" className="hover:text-foreground transition-colors"><Compass className="w-4 h-4" /></Link>
          <Link href="#" className="hover:text-foreground transition-colors"><Globe className="w-4 h-4" /></Link>
          <Link href="#" className="hover:text-foreground transition-colors"><Palette className="w-4 h-4" /></Link>
        </div>
      </div>
    </footer>
  );
}