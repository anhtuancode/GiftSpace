// src/features/demo/components/mobile-demo-modal.tsx
"use client";

import { useState } from "react";
import { useDemoModal } from "../store/use-demo-modal";
import {
  X,
  RotateCw,
  ExternalLink,
  Smartphone,
  Tablet,
  ShoppingBag,
  QrCode,
  Sparkles,
  MousePointerClick,
} from "lucide-react";

type DeviceType = "iphone" | "pixel" | "ipad";

interface DeviceConfig {
  name: string;
  width: number;
  height: number;
  frameRadius: string;
  hasIsland?: boolean;
}

const DEVICES: Record<DeviceType, DeviceConfig> = {
  iphone: {
    name: "iPhone 15 Pro",
    width: 393,
    height: 750,
    frameRadius: "rounded-[46px]",
    hasIsland: true,
  },
  pixel: {
    name: "Pixel 8 Pro",
    width: 412,
    height: 760,
    frameRadius: "rounded-[40px]",
    hasIsland: false,
  },
  ipad: {
    name: "iPad Mini",
    width: 540,
    height: 720,
    frameRadius: "rounded-[32px]",
    hasIsland: false,
  },
};

export function MobileDemoModal() {
  const { isOpen, template, closeDemo } = useDemoModal();
  const [selectedDevice, setSelectedDevice] = useState<DeviceType>("iphone");
  const [iframeKey, setIframeKey] = useState(0);

  if (!isOpen || !template) return null;

  const currentDevice = DEVICES[selectedDevice];
  // URL live demo (nếu template không có sẵn, mặc định trỏ về 1 trang tĩnh hoặc chính trang chủ)
  const demoUrl = template.demoUrl || "https://example.com";

  const handleReload = () => {
    setIframeKey((prev) => prev + 1);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/60 backdrop-blur-md animate-in fade-in duration-200">
      {/* Click ngoài để đóng */}
      <div className="fixed inset-0" onClick={closeDemo} />

      {/* Main Modal Box */}
      <div className="relative w-full max-w-5xl max-h-[92vh] bg-white dark:bg-[#161014] border border-border dark:border-[#2a1d25] rounded-3xl shadow-2xl z-10 flex flex-col overflow-hidden text-foreground animate-in zoom-in-95 duration-200">
        
        {/* Top Header Bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border/70 dark:border-[#2a1d25] bg-surface/50 dark:bg-[#181216]/50">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
              <Smartphone className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-sm text-foreground">
                  {template.title} — Mobile Live Demo
                </h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-primary/15 text-primary border border-primary/20">
                  INTERACTIVE PREVIEW
                </span>
              </div>
              <p className="text-[11px] text-muted-foreground">
                by {template.author} • {currentDevice.name} ({currentDevice.width} × {currentDevice.height} px)
              </p>
            </div>
          </div>

          {/* Action Icons */}
          <div className="flex items-center gap-1.5">
            <button
              onClick={handleReload}
              className="p-2 rounded-xl border border-border dark:border-[#2d1e27] hover:bg-surface-hover text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
              title="Tải lại trang demo"
            >
              <RotateCw className="w-3.5 h-3.5" />
            </button>
            <a
              href={demoUrl}
              target="_blank"
              rel="noreferrer"
              className="p-2 rounded-xl border border-border dark:border-[#2d1e27] hover:bg-surface-hover text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
              title="Mở tab mới"
            >
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <button
              onClick={closeDemo}
              className="p-2 rounded-xl border border-border dark:border-[#2d1e27] bg-surface dark:bg-[#1d1419] hover:bg-surface-hover text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content Body: 2 Columns */}
        <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-[#fdf8f8] dark:bg-[#120d11]">
          
          {/* CỘT TRÁI (7 COLS): KHUNG MOCKUP ĐIỆN THOẠI GIẢ LẬP */}
          <div className="lg:col-span-7 flex flex-col items-center justify-center">
            <div
              className={`relative border-[10px] border-[#1f191d] shadow-2xl overflow-hidden bg-white dark:bg-black transition-all duration-300 ${currentDevice.frameRadius}`}
              style={{
                width: `${Math.min(currentDevice.width, 390)}px`,
                height: `${Math.min(currentDevice.height, 680)}px`,
              }}
            >
              {/* Dynamic Island (Mô phỏng camera viên thuốc iPhone) */}
              {currentDevice.hasIsland && (
                <div className="absolute top-2.5 left-1/2 -translate-x-1/2 w-24 h-5 bg-black rounded-full z-30 flex items-center justify-end pr-2 pointer-events-none">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#111] ring-1 ring-neutral-800" />
                </div>
              )}

              {/* Loa thoại / Thanh trạng thái nhỏ trên đỉnh */}
              <div className="absolute top-1 left-0 right-0 h-4 z-20 flex justify-between items-center px-6 text-[10px] font-semibold text-neutral-400 pointer-events-none select-none">
                <span>9:41</span>
                <div className="flex items-center gap-1">
                  <span>5G</span>
                  <div className="w-4 h-2 border border-neutral-400 rounded-xs" />
                </div>
              </div>

              {/* IFRAME TRẢI NGHIỆM TƯƠNG TÁC THẬT (SCROLL, CLICK, MENU) */}
              <iframe
                key={iframeKey}
                src={demoUrl}
                title="Interactive Mobile Mockup"
                className="w-full h-full pt-6 border-0 select-auto overflow-y-auto"
                style={{
                  colorScheme: "light",
                }}
              />

              {/* Thanh Home Bar dưới đáy iPhone */}
              <div className="absolute bottom-1 left-1/2 -translate-x-1/2 w-32 h-1 bg-neutral-400/80 rounded-full pointer-events-none z-30" />
            </div>

            {/* Hint hướng dẫn scroll */}
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-3 select-none">
              <MousePointerClick className="w-3.5 h-3.5 text-primary" />
              <span>Scroll or interact inside mockup frame</span>
            </div>
          </div>

          {/* CỘT PHẢI (5 COLS): THÔNG SỐ, SWITCHER & CALL TO ACTION */}
          <div className="lg:col-span-5 space-y-5 text-left">
            {/* Tag công nghệ */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs text-muted-foreground flex-wrap">
                <span className="font-semibold text-primary">Figma + React + Tailwind</span>
                <span>•</span>
                <span>100% Responsive</span>
              </div>
              <h2 className="text-2xl font-bold tracking-tight text-foreground">
                {template.title}
              </h2>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Experience a seamless mobile-first portfolio engineered with butter-smooth 120Hz gesture navigation, retina image rendering, and fully modular components.
              </p>
            </div>

            {/* Chỉ số Performance Card */}
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded-2xl bg-white dark:bg-[#181216] border border-border dark:border-[#2a1d25] shadow-2xs">
                <span className="text-lg font-bold text-foreground">99/100</span>
                <p className="text-[11px] text-muted-foreground mt-0.5">Mobile Performance</p>
              </div>
              <div className="p-3.5 rounded-2xl bg-white dark:bg-[#181216] border border-border dark:border-[#2a1d25] shadow-2xs">
                <span className="text-lg font-bold text-foreground">&lt; 0.6s</span>
                <p className="text-[11px] text-muted-foreground mt-0.5">Interactive Speed</p>
              </div>
            </div>

            {/* Device Viewport Switcher */}
            <div className="space-y-2">
              <label className="text-[11px] font-bold text-muted-foreground tracking-wider uppercase">
                DEVICE VIEWPORT SWITCHER
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(["iphone", "pixel", "ipad"] as DeviceType[]).map((deviceKey) => (
                  <button
                    key={deviceKey}
                    type="button"
                    onClick={() => setSelectedDevice(deviceKey)}
                    className={`py-2 px-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-center ${
                      selectedDevice === deviceKey
                        ? "bg-primary text-primary-foreground shadow-sm shadow-primary/20"
                        : "bg-white dark:bg-[#181216] border border-border dark:border-[#2a1d25] text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {DEVICES[deviceKey].name}
                  </button>
                ))}
              </div>
            </div>

            {/* Test on real phone QR Card */}
            <div className="p-3.5 rounded-2xl bg-white dark:bg-[#181216] border border-border dark:border-[#2a1d25] flex items-center gap-3.5 shadow-2xs">
              <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <QrCode className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-foreground">Test on your real phone</p>
                <p className="text-[11px] text-muted-foreground leading-tight mt-0.5">
                  Scan with your smartphone camera to launch the live demo directly on Safari or Chrome.
                </p>
              </div>
            </div>

            {/* Nút Mua & Quay lại */}
            <div className="flex items-center gap-2.5 pt-2">
              <button
                type="button"
                className="flex-1 py-3 px-4 rounded-xl bg-primary text-primary-foreground text-xs font-bold hover:opacity-90 transition-opacity flex items-center justify-center gap-2 shadow-md shadow-primary/20 cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Get {template.title.split("—")[0].trim()} — {template.price}</span>
              </button>
              <button
                type="button"
                onClick={closeDemo}
                className="py-3 px-4 rounded-xl border border-border dark:border-[#2a1d25] bg-white dark:bg-[#181216] text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
              >
                Back to Hub
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}