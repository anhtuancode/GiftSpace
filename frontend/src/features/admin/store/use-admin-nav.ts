// frontend/src/features/admin/store/use-admin-nav.ts
import { create } from "zustand";

interface AdminNavStore {
  mode: "sidebar" | "dock";
  setMode: (mode: "sidebar" | "dock") => void;
  toggleMode: () => void;
}

export const useAdminNav = create<AdminNavStore>((set) => ({
  mode: "sidebar", // mặc định là sidebar
  setMode: (mode) => {
    if (typeof window !== "undefined") {
      localStorage.setItem("admin_nav_mode", mode);
    }
    set({ mode });
  },
  toggleMode: () =>
    set((state) => {
      const nextMode = state.mode === "sidebar" ? "dock" : "sidebar";
      if (typeof window !== "undefined") {
        localStorage.setItem("admin_nav_mode", nextMode);
      }
      return { mode: nextMode };
    }),
}));