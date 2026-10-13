// src/features/demo/store/use-demo-modal.ts
import { create } from "zustand";

export interface DemoTemplate {
  id: number | string;
  title: string;
  author: string;
  price: string;
  demoUrl?: string;
  tech?: string;
  description?: string;
}

interface DemoModalStore {
  isOpen: boolean;
  template: DemoTemplate | null;
  openDemo: (template: DemoTemplate) => void;
  closeDemo: () => void;
}

export const useDemoModal = create<DemoModalStore>((set) => ({
  isOpen: false,
  template: null,
  openDemo: (template) => set({ isOpen: true, template }),
  closeDemo: () => set({ isOpen: false, template: null }),
}));