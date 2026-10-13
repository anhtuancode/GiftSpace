// src/components/layout/top-bar.tsx
import { TOP_BAR_MESSAGE } from "@/lib/constants";
import { Sparkles } from "lucide-react";

export function TopBar() {
  return (
    <div className="bg-primary text-primary-foreground py-2 px-4 text-xs font-medium tracking-wide">
      <div className="max-w-7xl mx-auto flex items-center justify-center gap-2 text-center">
        <Sparkles className="w-3.5 h-3.5 shrink-0 animate-pulse" />
        <span>{TOP_BAR_MESSAGE}</span>
      </div>
    </div>
  );
}