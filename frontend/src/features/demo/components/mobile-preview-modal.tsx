// frontend/src/features/demo/components/mobile-preview-modal.tsx
"use client";

import { X, ExternalLink, Smartphone, RefreshCw } from "lucide-react";
import { useState } from "react";

interface MobilePreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  url: string | null;
  perfScore?: number;
  interactiveSpeed?: string;
}

export function MobilePreviewModal({
  isOpen,
  onClose,
  title,
  url,
  perfScore = 99,
  interactiveSpeed = "< 0.6s",
}: MobilePreviewModalProps) {
  const [iframeKey, setIframeKey] = useState(0);

  if (!isOpen || !url) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="fixed inset-0" onClick={onClose} />

      <div className="relative z-10 flex flex-col items-center">
        {/* Thanh công cụ điều khiển trên đầu khung máy */}
        <div className="w-[360px] sm:w-[380px] mb-3 px-4 py-2.5 rounded-2xl bg-white dark:bg-[#181216] border border-[#f3dcdb] dark:border-[#2a1d25] flex items-center justify-between shadow-lg text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <Smartphone className="w-4 h-4 text-primary shrink-0" />
            <span className="font-bold truncate text-[#1c1917] dark:text-white max-w-[140px]">
              {title}
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 font-bold text-[10px]">
              {perfScore}pt
            </span>
            <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary font-bold text-[10px]">
              {interactiveSpeed}
            </span>
            <button
              onClick={() => setIframeKey((prev) => prev + 1)}
              className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-neutral-800 text-[#78716c] cursor-pointer"
              title="Tải lại iframe"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
            <a
              href={url}
              target="_blank"
              rel="noreferrer"
              className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-neutral-800 text-[#78716c] hover:text-primary cursor-pointer"
              title="Mở trong tab mới"
            >
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <button
              onClick={onClose}
              className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-neutral-800 text-[#78716c] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Khung vỏ iPhone mô phỏng (Mockup Frame) */}
        <div className="relative w-[360px] sm:w-[375px] h-[680px] bg-black rounded-[48px] p-3 shadow-2xl border-4 border-[#2b2729] ring-1 ring-white/10 flex flex-col justify-between overflow-hidden">
          {/* Tai thỏ / Dynamic Island */}
          <div className="absolute top-4 left-1/2 -translate-x-1/2 w-24 h-5 bg-black rounded-full z-20 flex items-center justify-center">
            <div className="w-2.5 h-2.5 rounded-full bg-[#111] mr-2" />
            <div className="w-2 h-2 rounded-full bg-[#051a30]" />
          </div>

          {/* Màn hình hiển thị Web Demo bên trong iPhone */}
          <div className="w-full h-full rounded-[38px] overflow-hidden bg-white relative">
            <iframe
              key={iframeKey}
              src={url}
              title={title}
              className="w-full h-full border-0 select-none"
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
            />
          </div>

          {/* Thanh gạt Home Bar dưới đáy iPhone */}
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-32 h-1 bg-white/40 rounded-full pointer-events-none" />
        </div>
      </div>
    </div>
  );
}