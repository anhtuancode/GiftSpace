import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatVnd(amount?: string | number | null): string {
  const num = Number(amount ?? 0);
  if (Number.isNaN(num)) return "0đ";
  return `${Math.round(num).toLocaleString("vi-VN")}đ`;
}
