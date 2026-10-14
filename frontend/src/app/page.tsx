"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Search, Monitor, Smartphone, ShoppingBag } from "lucide-react";
import { useAuthModal } from "@/features/auth/store/use-auth-modal";
import { getCurrentUser } from "@/features/auth/actions/get-current-user";
import { User } from "@/features/auth/types";
import { useDemoModal } from "@/features/demo/store/use-demo-modal";

const CATEGORY_TAGS = [
  { label: "All", active: true },
  { label: "Web Design" },
  { label: "Mobile Apps" },
  { label: "E-commerce" },
  { label: "SaaS" },
  { label: "Portfolio" },
  { label: "Branding" },
];

const TEMPLATES = [
  {
    id: 1,
    title: "Veloce – Mobile Design System & UI Kit",
    author: "HyperType",
    updated: "Updated 2 weeks ago",
    price: "$39.00",
    license: "Bản quyền thương mại",
    image: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&auto=format&fit=crop&q=80",
  },
  {
    id: 2,
    title: "Nexus – SaaS Analytics & CRM Suite",
    author: "PixelForge",
    updated: "Updated 1 week ago",
    price: "$59.00",
    license: "Bản quyền thương mại",
    image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&auto=format&fit=crop&q=80",
  },
  {
    id: 3,
    title: "Atelier – Minimalist E-commerce UI Kit",
    author: "CraftWorks",
    updated: "Updated 5 days ago",
    price: "$45.00",
    license: "Bản quyền thương mại",
    image: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=600&auto=format&fit=crop&q=80",
  },
  {
    id: 4,
    title: "Solstice – Editorial & Personal Portfolio",
    author: "Elena Vance",
    updated: "Updated 4 days ago",
    price: "$35.00",
    license: "Bản quyền thương mại",
    image: "https://images.unsplash.com/photo-1509319117193-57bab727e09d?w=600&auto=format&fit=crop&q=80",
  },
  {
    id: 5,
    title: "Lumina – Agency Portfolio Template",
    author: "Studio Aurora",
    updated: "Updated 2 days ago",
    price: "$49.00",
    license: "Bản quyền thương mại",
    image: "https://images.unsplash.com/photo-1497366216548-37526070297c?w=600&auto=format&fit=crop&q=80",
  },
  {
    id: 6,
    title: "MonoHaus – Architecture Studio Showcase",
    author: "Nord Design",
    updated: "Updated 3 days ago",
    price: "$42.00",
    license: "Bản quyền thương mại",
    image: "https://images.unsplash.com/photo-1513694203232-719a280e022f?w=600&auto=format&fit=crop&q=80",
  },
];

export default function HomePage() {
  const { openDemo } = useDemoModal();
  const router = useRouter();
  const { openModal } = useAuthModal();
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  // Lấy trạng thái đăng nhập từ cookie
  useEffect(() => {
    async function fetchUser() {
      const user = await getCurrentUser();
      setCurrentUser(user);
    }
    fetchUser();
  }, []);

  const handlePurchase = (tpl: typeof TEMPLATES[0]) => {
    if (!currentUser) {
      // 1. Chưa đăng nhập: Mở modal Auth
      openModal({
        id: tpl.id,
        title: tpl.title,
        price: tpl.price,
        license: tpl.license,
        image: tpl.image,
      });
    } else {
      // 2. ĐÃ ĐĂNG NHẬP: Chuyển hướng sang trang checkout
      router.push(`/checkout?templateId=${tpl.id}`);
    }
  };

  const handleOpenMobileDemo = (tpl: typeof TEMPLATES[0]) => {
    if (!currentUser) {
      // NẾU CHƯA ĐĂNG NHẬP: BẬT POPUP LOGIN
      openModal({
        id: tpl.id,
        title: tpl.title,
        price: tpl.price,
        license: tpl.license,
        image: tpl.image,
      });
    } else {
      // NẾU ĐÃ ĐĂNG NHẬP: MỞ MOBILE LIVE DEMO POPUP
      openDemo({
        id: tpl.id,
        title: tpl.title,
        author: tpl.author,
        price: tpl.price,
        demoUrl: "https://nextjs.org", // Hoặc route demo nội bộ của bạn
      });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* 1. Hero Section */}
      <div className="text-center space-y-4 max-w-3xl mx-auto pt-4">
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full border border-primary/30 bg-primary/10 text-primary text-xs font-medium">
          <span>‹</span> Production-Ready Assets & UI Kits
        </div>

        <h1 className="font-serif text-4xl sm:text-5xl font-bold tracking-tight text-foreground leading-[1.15]">
          Curated Digital Assets & Web Templates
        </h1>

        <p className="text-sm sm:text-base text-muted-foreground max-w-2xl mx-auto leading-relaxed">
          Explore a hand-crafted library of production-ready web demos, responsive templates, and design system kits built for modern creators and dev teams.
        </p>

        {/* Search Bar */}
        <div className="pt-4 max-w-2xl mx-auto">
          <div className="flex items-center gap-2 bg-surface border border-border rounded-full p-1.5 pl-5 shadow-xs">
            <Search className="w-4 h-4 text-muted-foreground shrink-0" />
            <input
              type="text"
              placeholder="Search templates, components, UI kits..."
              className="w-full text-sm bg-transparent focus:outline-none text-foreground placeholder:text-muted-foreground"
            />
            <button className="bg-primary text-primary-foreground text-xs font-bold px-6 py-2.5 rounded-full hover:opacity-90 transition-opacity shrink-0 flex items-center gap-1.5 cursor-pointer">
              <span>Search</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. Filter Pills */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-b border-border/60 pb-4">
        <div className="flex items-center gap-2.5 overflow-x-auto w-full sm:w-auto no-scrollbar">
          {CATEGORY_TAGS.map((tag) => (
            <button
              key={tag.label}
              className={`px-4 py-1.5 text-xs font-medium rounded-full transition-colors whitespace-nowrap cursor-pointer ${tag.active
                ? "bg-primary text-primary-foreground"
                : "bg-surface border border-border text-foreground/80 hover:bg-surface-hover"
                }`}
            >
              {tag.label}
            </button>
          ))}
        </div>
        <span className="text-xs text-muted-foreground whitespace-nowrap self-end sm:self-center">
          Showing <strong className="text-foreground">48</strong> assets
        </span>
      </div>

      {/* 3. Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {TEMPLATES.map((tpl) => (
          <div
            key={tpl.id}
            className="bg-surface rounded-2xl border border-border overflow-hidden shadow-xs hover:border-primary/40 transition-colors flex flex-col"
          >
            {/* Thumbnail */}
            <div className="aspect-[16/10] w-full overflow-hidden bg-muted relative">
              <img
                src={tpl.image}
                alt={tpl.title}
                className="w-full h-full object-cover object-top hover:scale-105 transition-transform duration-300"
              />
            </div>

            {/* Body */}
            <div className="p-4 flex-1 flex flex-col justify-between space-y-4">
              <div className="space-y-1">
                <h3 className="font-semibold text-sm text-foreground line-clamp-1">
                  {tpl.title}
                </h3>
                <p className="text-xs text-muted-foreground">
                  by <span className="font-medium text-foreground">{tpl.author}</span> • {tpl.updated}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2 pt-2">
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <button className="border border-border rounded-lg py-1.5 flex items-center justify-center gap-1.5 text-muted-foreground hover:text-foreground hover:bg-surface-hover transition-colors cursor-pointer">
                    <Monitor className="w-3.5 h-3.5" />
                    <span>Web Demo</span>
                  </button>
                  <button onClick={() => handleOpenMobileDemo(tpl)} className="border border-border rounded-lg py-1.5 flex items-center justify-center gap-1.5 text-muted-foreground hover:text-foreground hover:bg-surface-hover transition-colors cursor-pointer">
                    <Smartphone className="w-3.5 h-3.5" />
                    <span>Mobile Demo</span>
                  </button>
                </div>

                {/* NÚT PURCHASE ĐÃ KIỂM TRA ĐIỀU KIỆN ĐĂNG NHẬP */}
                <button
                  onClick={() => handlePurchase(tpl)}
                  className="w-full bg-primary text-primary-foreground text-xs font-bold py-2.5 rounded-lg hover:opacity-90 transition-opacity flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>{currentUser ? "Mua ngay" : "Purchase"}</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* 4. Pagination */}
      <div className="flex flex-col items-center gap-4 pt-6">
        <button className="px-6 py-2.5 rounded-full border border-border bg-surface text-xs font-semibold text-foreground hover:bg-surface-hover transition-colors cursor-pointer">
          Load More Assets
        </button>

        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <button className="w-7 h-7 rounded border border-border flex items-center justify-center">‹</button>
          <button className="w-7 h-7 rounded bg-primary text-primary-foreground font-bold flex items-center justify-center">1</button>
          <button className="w-7 h-7 rounded border border-border flex items-center justify-center">2</button>
          <button className="w-7 h-7 rounded border border-border flex items-center justify-center">3</button>
          <span>...</span>
          <button className="w-7 h-7 rounded border border-border flex items-center justify-center">8</button>
          <button className="w-7 h-7 rounded border border-border flex items-center justify-center">›</button>
        </div>
      </div>
    </div>
  );
}