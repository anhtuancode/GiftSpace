// src/features/demo/components/mobile-demo-modal.tsx
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import QRCode from "qrcode";
import { useDemoModal } from "../store/use-demo-modal";
import {
  X,
  RotateCw,
  ExternalLink,
  Smartphone,
  ShoppingBag,
  QrCode,
  MousePointerClick,
  ShieldAlert,
  Monitor,
  Loader2,
} from "lucide-react";

type DeviceType = "iphone" | "pixel" | "ipad";
type ViewMode = "mobile" | "desktop-fit";

interface DeviceConfig {
  name: string;
  width: number;
  height: number;
  frameRadius: string;
  hasIsland?: boolean;
  isTablet?: boolean;
}

const DEVICES: Record<DeviceType, DeviceConfig> = {
  iphone: {
    name: "iPhone 15 Pro",
    width: 393,
    height: 852,
    frameRadius: "rounded-[46px]",
    hasIsland: true,
  },
  pixel: {
    name: "Pixel 8 Pro",
    width: 412,
    height: 915,
    frameRadius: "rounded-[40px]",
    hasIsland: false,
  },
  ipad: {
    name: "iPad Mini",
    width: 768,
    height: 1024,
    frameRadius: "rounded-[32px]",
    hasIsland: false,
    isTablet: true,
  },
};

const RAW_BASE_URL =
  process.env.NEXT_PUBLIC_BACKEND_API_URL ||
  process.env.BACKEND_API_URL ||
  "http://localhost:8000/api/v1";

const BASE_URL = RAW_BASE_URL.replace(/\/+$/, "");

const DESKTOP_FIT_WIDTH = 1280;
const STATUS_BAR_HEIGHT = 28;

export function MobileDemoModal() {
  const router = useRouter();
  const { isOpen, template, closeDemo } = useDemoModal();
  const [selectedDevice, setSelectedDevice] = useState<DeviceType>("iphone");
  const [viewMode, setViewMode] = useState<ViewMode>("mobile");
  const [iframeKey, setIframeKey] = useState(0);
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [checkState, setCheckState] = useState<{
    status: "checking" | "ready" | "blocked";
    reason?: string | null;
  }>({ status: "checking", reason: null });

  const demoUrl = template?.demoUrl || "https://nextjs.org";
  const templateId = template?.id;

  useEffect(() => {
    if (!isOpen || !templateId) return;

    let cancelled = false;
    setViewMode("mobile");
    setCheckState({ status: "checking", reason: null });
    setQrDataUrl("");

    QRCode.toDataURL(demoUrl, {
      width: 180,
      margin: 1,
      color: { dark: "#1f191d", light: "#ffffff" },
    })
      .then((url) => {
        if (!cancelled) setQrDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setQrDataUrl("");
      });

    const controller = new AbortController();
    fetch(
      `${BASE_URL}/assets/demo-check?url=${encodeURIComponent(demoUrl)}`,
      { signal: controller.signal },
    )
      .then(async (res) => {
        if (!res.ok) {
          throw new Error("check-failed");
        }
        const payload = await res.json();
        const data = payload?.data ?? payload;
        if (cancelled) return;

        if (data && data.embeddable === false) {
          setCheckState({
            status: "blocked",
            reason:
              data.reason ||
              "Trang web này không cho phép hiển thị bên trong khung giả lập.",
          });
        } else {
          setCheckState({ status: "ready", reason: null });
        }
      })
      .catch((err) => {
        if (cancelled || err?.name === "AbortError") return;
        setCheckState({ status: "ready", reason: null });
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [isOpen, templateId, demoUrl]);

  if (!isOpen || !template) return null;

  const currentDevice = DEVICES[selectedDevice];
  const maxFrameWidth = currentDevice.isTablet ? 470 : 330;
  const maxFrameHeight = 580;

  const frameScale = Math.min(
    maxFrameWidth / currentDevice.width,
    maxFrameHeight / currentDevice.height,
    1,
  );

  const scaledWidth = Math.round(currentDevice.width * frameScale);
  const scaledHeight = Math.round(currentDevice.height * frameScale);

  const innerViewportWidth =
    viewMode === "desktop-fit" ? DESKTOP_FIT_WIDTH : currentDevice.width;
  const contentScale = scaledWidth / innerViewportWidth;
  const scaledStatusBarHeight = Math.round(STATUS_BAR_HEIGHT * frameScale);
  const availableIframeDisplayHeight = Math.max(
    180,
    scaledHeight - scaledStatusBarHeight,
  );
  const innerIframeHeight = Math.round(
    availableIframeDisplayHeight / contentScale,
  );

  const techLabel =
    template.techStack && template.techStack.length > 0
      ? template.techStack.join(" + ")
      : "Next.js + Tailwind CSS";

  const perfScoreLabel =
    typeof template.mobilePerfScore === "number"
      ? `${template.mobilePerfScore}/100`
      : "99/100";

  const interactiveSpeedLabel = template.interactiveSpeed || "< 0.6s";
  const descriptionText =
    template.description ||
    "Trải nghiệm giao diện tối ưu Mobile-First, tốc độ phản hồi mượt mà và cấu trúc component chuẩn chỉnh.";

  const handleReload = () => {
    setIframeKey((prev) => prev + 1);
  };

  const handleGetTemplate = () => {
    const slugOrId = template.slug || template.id;
    closeDemo();
    router.push(`/checkout?slug=${encodeURIComponent(slugOrId)}`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/60 backdrop-blur-md animate-in fade-in duration-200">
      {/* Click ngoài để đóng */}
      <div className="fixed inset-0" onClick={closeDemo} />

      {/* Main Modal Box */}
      <div className="relative w-full max-w-5xl max-h-[92vh] bg-white dark:bg-[#161014] border border-border dark:border-[#2a1d25] rounded-3xl shadow-2xl z-10 flex flex-col overflow-hidden text-foreground animate-in zoom-in-95 duration-200">
        {/* Top Header Bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border/70 dark:border-[#2a1d25] bg-surface/50 dark:bg-[#181216]/50">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <Smartphone className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-bold text-sm text-foreground truncate">
                  {template.title} — Mobile Live Demo
                </h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-primary/15 text-primary border border-primary/20 shrink-0">
                  {viewMode === "desktop-fit"
                    ? "FIT 1280PX"
                    : `SCALE ${Math.round(frameScale * 100)}%`}
                </span>
              </div>
              <p className="text-[11px] text-muted-foreground truncate">
                by {template.author} • {currentDevice.name} ({currentDevice.width} ×{" "}
                {currentDevice.height} px)
              </p>
            </div>
          </div>

          {/* Action Icons */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={handleReload}
              type="button"
              className="p-2 rounded-xl border border-border dark:border-[#2d1e27] hover:bg-surface-hover text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
              title="Tải lại trang demo"
            >
              <RotateCw className="w-3.5 h-3.5" />
            </button>
            <a
              href={demoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-xl border border-border dark:border-[#2d1e27] hover:bg-surface-hover text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
              title="Mở tab mới"
            >
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <button
              onClick={closeDemo}
              type="button"
              className="p-2 rounded-xl border border-border dark:border-[#2d1e27] bg-surface dark:bg-[#1d1419] hover:bg-surface-hover text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
              title="Đóng cửa sổ"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content Body: 2 Columns */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center bg-[#fdf8f8] dark:bg-[#120d11]">
          {/* CỘT TRÁI (7 COLS): KHUNG MOCKUP ĐIỆN THOẠI GIẢ LẬP */}
          <div className="lg:col-span-7 flex flex-col items-center justify-center">
            <div
              className={`relative border-[10px] border-[#1f191d] shadow-2xl overflow-hidden bg-white dark:bg-black transition-all duration-300 flex flex-col ${currentDevice.frameRadius}`}
              style={{
                width: `${scaledWidth}px`,
                height: `${scaledHeight}px`,
              }}
            >
              {/* Dynamic Island (Mô phỏng camera viên thuốc iPhone) */}
              {currentDevice.hasIsland && (
                <div className="absolute top-1.5 left-1/2 -translate-x-1/2 w-20 h-4 bg-black rounded-full z-30 flex items-center justify-end pr-1.5 pointer-events-none">
                  <div className="w-2 h-2 rounded-full bg-[#111] ring-1 ring-neutral-800" />
                </div>
              )}

              {/* Thanh trạng thái trên đỉnh */}
              <div
                className="shrink-0 w-full z-20 flex justify-between items-center px-5 text-[10px] font-semibold text-neutral-500 bg-white dark:bg-neutral-950 border-b border-neutral-100 dark:border-neutral-900 pointer-events-none select-none"
                style={{ height: `${scaledStatusBarHeight}px` }}
              >
                <span>9:41</span>
                <div className="flex items-center gap-1">
                  <span>5G</span>
                  <div className="w-3.5 h-2 border border-neutral-400 rounded-xs" />
                </div>
              </div>

              {/* VÙNG HIỂN THỊ IFRAME HOẶC FALLBACK KHI BỊ CHẶN */}
              <div
                className="relative overflow-hidden bg-white dark:bg-neutral-950"
                style={{
                  width: `${scaledWidth}px`,
                  height: `${availableIframeDisplayHeight}px`,
                }}
              >
                {checkState.status === "blocked" ? (
                  <div className="w-full h-full flex flex-col items-center justify-center p-5 text-center space-y-3.5 bg-[#fffafa] dark:bg-[#161014]">
                    <div className="w-11 h-11 rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                      <ShieldAlert className="w-5 h-5" />
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-xs font-bold text-foreground">
                        Không thể nhúng trực tiếp URL này
                      </h4>
                      <p className="text-[11px] text-muted-foreground leading-relaxed">
                        {checkState.reason ||
                          "Trang web đích bật cơ chế chặn iframe (X-Frame-Options / CSP)."}
                      </p>
                    </div>

                    {qrDataUrl && (
                      <div className="p-2.5 rounded-2xl bg-white border border-border shadow-2xs flex flex-col items-center gap-1.5">
                        <img
                          src={qrDataUrl}
                          alt="QR mở demo trên điện thoại thật"
                          className="w-24 h-24 object-contain"
                        />
                        <span className="text-[10px] font-medium text-neutral-600">
                          Quét để mở trên điện thoại
                        </span>
                      </div>
                    )}

                    <a
                      href={demoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-bold hover:opacity-90 transition-opacity shadow-sm shadow-primary/20"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Mở Live Demo ở Tab mới</span>
                    </a>
                  </div>
                ) : (
                  <>
                    <iframe
                      key={`${iframeKey}-${viewMode}-${selectedDevice}`}
                      src={demoUrl}
                      title="Interactive Mobile Mockup"
                      sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"
                      className="border-0 select-auto bg-white"
                      style={{
                        width: `${innerViewportWidth}px`,
                        height: `${innerIframeHeight}px`,
                        transform: `scale(${contentScale})`,
                        transformOrigin: "top left",
                        colorScheme: "light",
                      }}
                    />
                    {checkState.status === "checking" && (
                      <div className="absolute top-2 right-2 z-20 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/70 text-white text-[10px] font-medium backdrop-blur-xs pointer-events-none">
                        <Loader2 className="w-3 h-3 animate-spin" />
                        <span>Đang kiểm tra URL...</span>
                      </div>
                    )}
                  </>
                )}
              </div>

              {/* Thanh Home Bar dưới đáy */}
              <div className="absolute bottom-1 left-1/2 -translate-x-1/2 w-24 h-1 bg-neutral-400/80 rounded-full pointer-events-none z-30" />
            </div>

            {/* Hint hướng dẫn scroll */}
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-3 select-none">
              <MousePointerClick className="w-3.5 h-3.5 text-primary" />
              <span>
                Cuộn hoặc tương tác trực tiếp trong khung ({currentDevice.width}×
                {currentDevice.height}px)
              </span>
            </div>
          </div>

          {/* CỘT PHẢI (5 COLS): THÔNG SỐ, SWITCHER & CALL TO ACTION */}
          <div className="lg:col-span-5 space-y-4 text-left">
            {/* Tag công nghệ */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs text-muted-foreground flex-wrap">
                <span className="font-semibold text-primary">{techLabel}</span>
                <span>•</span>
                <span>100% Responsive</span>
              </div>
              <h2 className="text-2xl font-bold tracking-tight text-foreground">
                {template.title}
              </h2>
              <p className="text-xs text-muted-foreground leading-relaxed line-clamp-3">
                {descriptionText}
              </p>
            </div>

            {/* Chỉ số Performance Card */}
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-2xl bg-white dark:bg-[#181216] border border-border dark:border-[#2a1d25] shadow-2xs">
                <span className="text-lg font-bold text-foreground">
                  {perfScoreLabel}
                </span>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  Mobile Performance
                </p>
              </div>
              <div className="p-3 rounded-2xl bg-white dark:bg-[#181216] border border-border dark:border-[#2a1d25] shadow-2xs">
                <span className="text-lg font-bold text-foreground">
                  {interactiveSpeedLabel}
                </span>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  Interactive Speed
                </p>
              </div>
            </div>

            {/* Device Viewport Switcher */}
            <div className="space-y-2">
              <label className="text-[11px] font-bold text-muted-foreground tracking-wider uppercase block">
                CHỌN THIẾT BỊ HIỂN THỊ
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(["iphone", "pixel", "ipad"] as DeviceType[]).map(
                  (deviceKey) => (
                    <button
                      key={deviceKey}
                      type="button"
                      onClick={() => setSelectedDevice(deviceKey)}
                      className={`py-2 px-2 rounded-xl text-xs font-semibold transition-all cursor-pointer text-center ${
                        selectedDevice === deviceKey
                          ? "bg-primary text-primary-foreground shadow-sm shadow-primary/20"
                          : "bg-white dark:bg-[#181216] border border-border dark:border-[#2a1d25] text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <div>{DEVICES[deviceKey].name}</div>
                      <div className="text-[10px] opacity-75 font-normal">
                        {DEVICES[deviceKey].width}×{DEVICES[deviceKey].height}
                      </div>
                    </button>
                  ),
                )}
              </div>
            </div>

            {/* Chế độ hiển thị Viewport (1:1 Mobile vs Fit 1280px cho site ngoài không responsive) */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-muted-foreground tracking-wider uppercase block">
                CHẾ ĐỘ KHUNG NHÌN (VIEWPORT)
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setViewMode("mobile")}
                  className={`py-2 px-3 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    viewMode === "mobile"
                      ? "bg-foreground text-background"
                      : "bg-white dark:bg-[#181216] border border-border dark:border-[#2a1d25] text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>Responsive 1:1</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("desktop-fit")}
                  className={`py-2 px-3 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    viewMode === "desktop-fit"
                      ? "bg-foreground text-background"
                      : "bg-white dark:bg-[#181216] border border-border dark:border-[#2a1d25] text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Monitor className="w-3.5 h-3.5" />
                  <span>Thu gọn (Fit 1280px)</span>
                </button>
              </div>
            </div>

            {/* Test on real phone QR Card */}
            <div className="p-3.5 rounded-2xl bg-white dark:bg-[#181216] border border-border dark:border-[#2a1d25] flex items-center gap-3.5 shadow-2xs">
              <div className="w-16 h-16 rounded-xl bg-white border border-border/70 flex items-center justify-center shrink-0 overflow-hidden p-1">
                {qrDataUrl ? (
                  <img
                    src={qrDataUrl}
                    alt="QR mở demo trên điện thoại thật"
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <QrCode className="w-6 h-6 text-primary/70" />
                )}
              </div>
              <div className="min-w-0 flex-1 space-y-1">
                <p className="text-xs font-bold text-foreground">
                  Test on your real phone
                </p>
                <p className="text-[11px] text-muted-foreground leading-snug">
                  Quét mã QR bằng Camera điện thoại để trải nghiệm mượt mà trên
                  Safari hoặc Chrome thật.
                </p>
              </div>
            </div>

            {/* Nút Mua & Quay lại */}
            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={handleGetTemplate}
                className="flex-1 py-3 px-4 rounded-xl bg-primary text-primary-foreground text-xs font-bold hover:opacity-90 transition-opacity flex items-center justify-center gap-2 shadow-md shadow-primary/20 cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>
                  Mua {template.title.split("—")[0].trim()} — {template.price}
                </span>
              </button>
              <button
                type="button"
                onClick={closeDemo}
                className="py-3 px-4 rounded-xl border border-border dark:border-[#2a1d25] bg-white dark:bg-[#181216] text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
