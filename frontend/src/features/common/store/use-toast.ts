// frontend/src/features/common/store/use-toast.ts
import { create } from "zustand";

export type ToastType = "success" | "error" | "info";

export interface ToastItem {
  id: string;
  message: string;
  type: ToastType;
  duration?: number;
}

interface ToastStore {
  toasts: ToastItem[];
  showToast: (message: string, type?: ToastType, duration?: number) => void;
  removeToast: (id: string) => void;
  clearToasts: () => void;
}

export const useToast = create<ToastStore>((set) => ({
  toasts: [],

  // Hàm gọi hiển thị thông báo
  showToast: (message: string, type: ToastType = "success", duration: number = 3500) => {
    const id = Math.random().toString(36).substring(2, 9);

    set((state) => ({
      toasts: [...state.toasts, { id, message, type, duration }],
    }));

    // Tự động gỡ bỏ thông báo sau khoảng thời gian duration (mặc định 3.5 giây)
    if (duration > 0) {
      setTimeout(() => {
        set((state) => ({
          toasts: state.toasts.filter((toast) => toast.id !== id),
        }));
      }, duration);
    }
  },

  // Hàm gỡ bỏ thông báo theo ID (khi click nút đóng X)
  removeToast: (id: string) => {
    set((state) => ({
      toasts: state.toasts.filter((toast) => toast.id !== id),
    }));
  },

  // Hàm xóa toàn bộ thông báo đang hiển thị
  clearToasts: () => {
    set({ toasts: [] });
  },
}));