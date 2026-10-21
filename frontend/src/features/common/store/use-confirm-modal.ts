// frontend/src/features/common/store/use-confirm-modal.ts
import { create } from "zustand";

export type ConfirmVariant = "danger" | "warning" | "primary";

interface ConfirmOptions {
  title?: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: ConfirmVariant;
}

interface ConfirmModalStore {
  isOpen: boolean;
  options: ConfirmOptions;
  resolver: ((value: boolean) => void) | null;
  confirm: (options: ConfirmOptions) => Promise<boolean>;
  handleConfirm: () => void;
  handleCancel: () => void;
}

export const useConfirmModal = create<ConfirmModalStore>((set, get) => ({
  isOpen: false,
  options: {
    title: "Xác nhận thao tác",
    message: "",
    confirmText: "Đồng ý",
    cancelText: "Hủy bỏ",
    variant: "danger",
  },
  resolver: null,

  // Hàm gọi confirm trả về Promise<boolean>
  confirm: (options) => {
    return new Promise((resolve) => {
      set({
        isOpen: true,
        options: {
          title: options.title || "Xác nhận thao tác",
          message: options.message,
          confirmText: options.confirmText || "Đồng ý",
          cancelText: options.cancelText || "Hủy bỏ",
          variant: options.variant || "danger",
        },
        resolver: resolve,
      });
    });
  },

  handleConfirm: () => {
    const { resolver } = get();
    if (resolver) resolver(true);
    set({ isOpen: false, resolver: null });
  },

  handleCancel: () => {
    const { resolver } = get();
    if (resolver) resolver(false);
    set({ isOpen: false, resolver: null });
  },
}));