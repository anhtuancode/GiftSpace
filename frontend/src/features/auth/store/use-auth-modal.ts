// src/features/auth/store/use-auth-modal.ts
import { create } from "zustand";

export interface SelectedProduct {
  id: string | number;
  title: string;
  price: string;
  license: string;
  image: string;
}

export type AuthModalView = "login" | "register" | "forgot-password";

interface AuthModalStore {
  isOpen: boolean;
  view: AuthModalView;
  selectedProduct: SelectedProduct | null;
  openModal: (product?: SelectedProduct, view?: AuthModalView) => void;
  closeModal: () => void;
  setView: (view: AuthModalView) => void;
}

export const useAuthModal = create<AuthModalStore>((set) => ({
  isOpen: false,
  view: "login",
  selectedProduct: null,
  openModal: (product, view = "login") =>
    set({ isOpen: true, selectedProduct: product || null, view }),
  closeModal: () => set({ isOpen: false, selectedProduct: null, view: "login" }),
  setView: (view) => set({ view }),
}));