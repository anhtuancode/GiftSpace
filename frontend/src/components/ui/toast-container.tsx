// frontend/src/components/ui/toast-container.tsx
"use client";

import { useToast } from "@/features/common/store/use-toast";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

export function ToastContainer() {
  const { toasts, removeToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-6 right-6 z-[120] flex flex-col gap-3 max-w-sm w-full px-4 pointer-events-none">
      {toasts.map((toast) => {
        const isSuccess = toast.type === "success";
        const isError = toast.type === "error";

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center justify-between gap-3 p-4 rounded-2xl shadow-xl border backdrop-blur-md transition-all animate-in slide-in-from-bottom-4 fade-in duration-200 ${
              isSuccess
                ? "bg-white/95 dark:bg-[#181216]/95 border-emerald-500/30 text-emerald-900 dark:text-emerald-300"
                : isError
                ? "bg-white/95 dark:bg-[#181216]/95 border-red-500/30 text-red-900 dark:text-red-300"
                : "bg-white/95 dark:bg-[#181216]/95 border-[#f3dcdb] dark:border-[#2a1d25] text-[#1c1917] dark:text-white"
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              {isSuccess && (
                <div className="w-7 h-7 rounded-full bg-emerald-500/10 text-emerald-600 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
              )}
              {isError && (
                <div className="w-7 h-7 rounded-full bg-red-500/10 text-red-600 flex items-center justify-center shrink-0">
                  <AlertCircle className="w-4 h-4" />
                </div>
              )}
              {!isSuccess && !isError && (
                <div className="w-7 h-7 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <Info className="w-4 h-4" />
                </div>
              )}

              <p className="text-xs font-semibold truncate leading-snug">
                {toast.message}
              </p>
            </div>

            <button
              type="button"
              onClick={() => removeToast(toast.id)}
              className="text-[#78716c] hover:text-[#1c1917] dark:hover:text-white transition-colors cursor-pointer shrink-0 p-1"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}