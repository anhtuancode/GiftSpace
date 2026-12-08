// frontend/src/features/settings/actions/settings.actions.ts
"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";

const RAW_BASE_URL =
  process.env.BACKEND_API_URL ||
  process.env.NEXT_PUBLIC_BACKEND_API_URL ||
  "http://localhost:8000/api/v1";

const BASE_URL = RAW_BASE_URL.replace(/\/+$/, "");

export interface SystemSettings {
  brandName: string;
  zaloPhone: string;
  contactEmail: string;
  siteDomain: string;
  bankId: string;
  bankAccountNo: string;
  bankAccountName: string;
  usdToVndRate: number;
}

const DEFAULT_SETTINGS: SystemSettings = {
  brandName: "GiftSpace",
  zaloPhone: "0789496755",
  contactEmail: "lead1122@giftspace.vn",
  siteDomain: "https://giftspace.vn",
  bankId: "MB",
  bankAccountNo: "0987654321",
  bankAccountName: "NGUYEN TUAN",
  usdToVndRate: 25000,
};

async function getAuthHeaders() {
  const cookieStore = await cookies();
  const token = cookieStore.get("access_token")?.value;

  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export async function getSystemSettingsAction(): Promise<SystemSettings> {
  try {
    const res = await fetch(`${BASE_URL}/settings`, {
      method: "GET",
      cache: "no-store",
    });

    if (!res.ok) return DEFAULT_SETTINGS;

    const json = await res.json();
    const data = json?.data ?? json;
    return {
      ...DEFAULT_SETTINGS,
      ...data,
      usdToVndRate: Number(data?.usdToVndRate) || DEFAULT_SETTINGS.usdToVndRate,
    };
  } catch (error) {
    console.error("Lỗi getSystemSettingsAction:", error);
    return DEFAULT_SETTINGS;
  }
}

export async function updateSystemSettingsAction(payload: Partial<SystemSettings>) {
  try {
    const headers = await getAuthHeaders();
    const res = await fetch(`${BASE_URL}/settings`, {
      method: "PATCH",
      headers,
      body: JSON.stringify(payload),
    });

    const json = await res.json();
    if (!res.ok) {
      return {
        success: false,
        message: Array.isArray(json?.message)
          ? json.message[0]
          : json?.message || "Lưu cài đặt hệ thống thất bại",
      };
    }

    revalidatePath("/admin/settings");
    revalidatePath("/checkout");
    return { success: true, data: (json?.data ?? json) as SystemSettings };
  } catch (error) {
    console.error("Lỗi updateSystemSettingsAction:", error);
    return { success: false, message: "Lỗi kết nối Backend" };
  }
}
