// src/components/layout/search-bar.tsx
"use client";

import { useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, Loader2 } from "lucide-react";
import { CATEGORIES } from "@/lib/constants";

export function SearchBar() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const [query, setQuery] = useState(searchParams.get("q") || "");
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get("category") || "all");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();

    startTransition(() => {
      const params = new URLSearchParams(searchParams.toString());
      if (trimmed) params.set("q", trimmed);
      else params.delete("q");

      if (selectedCategory && selectedCategory !== "all") {
        params.set("category", selectedCategory);
      } else {
        params.delete("category");
      }

      router.push(`/gifts?${params.toString()}`);
    });
  };

  return (
    <form onSubmit={handleSearch} className="flex items-center w-full max-w-xl border border-border rounded-full bg-surface hover:border-primary/50 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20 transition-all overflow-hidden">
      {/* Category Dropdown */}
      <select
        value={selectedCategory}
        onChange={(e) => setSelectedCategory(e.target.value)}
        className="hidden sm:block text-xs font-medium text-foreground/80 bg-transparent py-2.5 pl-4 pr-2 border-r border-border focus:outline-none cursor-pointer"
      >
        {CATEGORIES.map((cat) => (
          <option key={cat.slug} value={cat.slug} className="bg-surface text-foreground">
            {cat.name}
          </option>
        ))}
      </select>

      {/* Input Field */}
      <div className="relative flex-1 flex items-center">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Tìm quà tặng theo sở thích, dịp lễ..."
          className="w-full py-2 pl-4 pr-10 text-sm bg-transparent text-foreground placeholder:text-muted-foreground focus:outline-none"
        />
        {isPending ? (
          <Loader2 className="absolute right-3 w-4 h-4 text-muted-foreground animate-spin" />
        ) : (
          <button type="submit" className="absolute right-3 text-muted-foreground hover:text-primary transition-colors" aria-label="Tìm kiếm">
            <Search className="w-4 h-4" />
          </button>
        )}
      </div>
    </form>
  );
}