// src/components/layout/category-bar.tsx
import Link from "next/link";
import { CATEGORIES } from "@/lib/constants";
import { Flame } from "lucide-react";

export function CategoryBar() {
  return (
    <nav className="w-full border-b border-border bg-background/50 backdrop-blur-sm hidden md:block">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ul className="flex items-center gap-8 overflow-x-auto py-2.5 text-sm font-medium no-scrollbar">
          {CATEGORIES.map((category) => (
            <li key={category.slug} className="shrink-0">
              <Link
                href={`/gifts?category=${category.slug}`}
                className="flex items-center gap-1.5 text-foreground/75 hover:text-primary transition-colors"
              >
                <span>{category.name}</span>
                {category.isHot && (
                  <span className="flex items-center text-[10px] font-bold text-red-500 bg-red-500/10 px-1.5 py-0.5 rounded-full">
                    <Flame className="w-3 h-3 mr-0.5" /> HOT
                  </span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}