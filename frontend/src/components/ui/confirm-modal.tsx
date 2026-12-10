// frontend/src/components/ui/confirm-modal.tsx
"use client";

import { AlertTriangle, AlertCircle, HelpCircle, X } from "lucide-react";
import { useConfirmModal } from "@/features/common/store/use-confirm-modal";

export function ConfirmModal() {
  const { isOpen, options, handleConfirm, handleCancel } = useConfirmModal();

  if (!isOpen) return null;

  const isDanger = options.variant === "danger";
  const isWarning = options.variant === "warning";

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
      {/* Click vùng ngoài để đóng / hủy */}
      <div className="fixed inset-0" onClick={handleCancel} />

      <div className="relative w-full max-w-md bg-surface border border-border-elevated rounded-3xl p-6 shadow-2xl z-10 space-y-4 text-xs text-foreground animate-in zoom-in-95 duration-150">
        {/* Nút đóng X */}
        <button
          type="button"
          onClick={handleCancel}
          className="absolute top-4 right-4 p-1.5 rounded-full bg-surface-elevated border border-border-elevated hover:bg-surface-elevated-hover text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Nội dung thông báo & Icon */}
        <div className="flex items-start gap-3.5 pr-6">
          <div
            className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
              isDanger
                ? "bg-red-500/10 dark:bg-[#2e1621] text-red-600 dark:text-[#f47296] border border-red-500/20 dark:border-[#532336]"
                : isWarning
                ? "bg-amber-500/10 dark:bg-[#2a1720] text-amber-600 dark:text-[#f4b4c6] border border-amber-500/20 dark:border-[#4d2436]"
                : "bg-badge-bg text-primary border border-badge-border"
            }`}
          >
            {isDanger && <AlertTriangle className="w-5 h-5" />}
            {isWarning && <AlertCircle className="w-5 h-5" />}
            {!isDanger && !isWarning && <HelpCircle className="w-5 h-5" />}
          </div>

          <div className="space-y-1">
            <h3 className="text-sm font-bold text-foreground">
              {options.title}
            </h3>
            <p className="text-muted-foreground leading-relaxed">
              {options.message}
            </p>
          </div>
        </div>

        {/* Cụm nút bấm */}
        <div className="flex items-center justify-end gap-2 pt-3 border-t border-border">
          <button
            type="button"
            onClick={handleCancel}
            className="px-4 py-2 rounded-xl border border-border-elevated bg-surface-elevated font-semibold text-muted-foreground hover:text-foreground hover:bg-surface-elevated-hover transition-colors cursor-pointer"
          >
            {options.cancelText}
          </button>

          <button
            type="button"
            onClick={handleConfirm}
            className={`px-5 py-2 rounded-xl font-bold text-white transition-opacity cursor-pointer shadow-sm ${
              isDanger
                ? "bg-red-600 hover:opacity-90"
                : isWarning
                ? "bg-amber-600 hover:opacity-90"
                : "bg-primary hover:opacity-90"
            }`}
          >
            {options.confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}