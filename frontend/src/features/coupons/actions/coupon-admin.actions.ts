// frontend/src/features/coupons/actions/coupon-admin.actions.ts
"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";

const RAW_BASE_URL =
  process.env.BACKEND_API_URL ||
  process.env.NEXT_PUBLIC_BACKEND_API_URL ||
  "http://localhost:8000/api/v1";

const BASE_URL = RAW_BASE_URL.replace(/\/+$/, "");

export interface CouponItem {
  id: string;
  code: string;
  description: string | null;
  discountType: "PERCENTAGE" | "FIXED";
  discountValue: number;
  maxUses: number | null;
  usedCount: number;
  expiresAt: string | null;
  isActive: boolean;
  createdAt: string;
}

export interface UpsertCouponPayload {
  code: string;
  description?: string;
  discountType: "PERCENTAGE" | "FIXED";
  discountValue: number;
  maxUses?: number | null;
  expiresAt?: string | null;
  isActive?: boolean;
}

async function getAuthHeaders() {
  const cookieStore = await cookies();
  const token = cookieStore.get("access_token")?.value;

  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export async function fetchCouponsAction(search?: string): Promise<CouponItem[]> {
  try {
    const headers = await getAuthHeaders();
    const qs = search?.trim() ? `?search=${encodeURIComponent(search.trim())}` : "";
    const res = await fetch(`${BASE_URL}/coupons${qs}`, {
      method: "GET",
      headers,
      cache: "no-store",
    });

    if (!res.ok) return [];
    const json = await res.json();
    const result = json?.data ?? json;
    return Array.isArray(result) ? result : [];
  } catch (error) {
    console.error("Lỗi fetchCouponsAction:", error);
    return [];
  }
}

export async function createCouponAction(payload: UpsertCouponPayload) {
  try {
    const headers = await getAuthHeaders();
    const res = await fetch(`${BASE_URL}/coupons`, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
    });

    const json = await res.json();
    if (!res.ok) {
      return {
        success: false,
        message: Array.isArray(json?.message)
          ? json.message[0]
          : json?.message || "Tạo mã giảm giá thất bại",
      };
    }

    revalidatePath("/admin/coupons");
    return { success: true, data: (json?.data ?? json) as CouponItem };
  } catch (error) {
    console.error("Lỗi createCouponAction:", error);
    return { success: false, message: "Lỗi kết nối Backend" };
  }
}

export async function updateCouponAction(id: string, payload: Partial<UpsertCouponPayload>) {
  try {
    const headers = await getAuthHeaders();
    const res = await fetch(`${BASE_URL}/coupons/${id}`, {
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
          : json?.message || "Cập nhật mã giảm giá thất bại",
      };
    }

    revalidatePath("/admin/coupons");
    return { success: true, data: (json?.data ?? json) as CouponItem };
  } catch (error) {
    console.error("Lỗi updateCouponAction:", error);
    return { success: false, message: "Lỗi kết nối Backend" };
  }
}

export async function toggleCouponAction(id: string) {
  try {
    const headers = await getAuthHeaders();
    const res = await fetch(`${BASE_URL}/coupons/${id}/toggle`, {
      method: "PATCH",
      headers,
    });

    const json = await res.json();
    if (!res.ok) {
      return {
        success: false,
        message: json?.message || "Không thể thay đổi trạng thái mã giảm giá",
      };
    }

    revalidatePath("/admin/coupons");
    return { success: true, data: (json?.data ?? json) as CouponItem };
  } catch (error) {
    console.error("Lỗi toggleCouponAction:", error);
    return { success: false, message: "Lỗi kết nối Backend" };
  }
}

export async function deleteCouponAction(id: string) {
  try {
    const headers = await getAuthHeaders();
    const res = await fetch(`${BASE_URL}/coupons/${id}`, {
      method: "DELETE",
      headers,
    });

    if (!res.ok) {
      const json = await res.json().catch(() => ({}));
      return {
        success: false,
        message: json?.message || "Xóa mã giảm giá thất bại",
      };
    }

    revalidatePath("/admin/coupons");
    return { success: true };
  } catch (error) {
    console.error("Lỗi deleteCouponAction:", error);
    return { success: false, message: "Lỗi kết nối Backend" };
  }
}

export interface ValidateCouponResult {
  valid: boolean;
  code: string;
  description: string | null;
  discountType: "PERCENTAGE" | "FIXED";
  discountValue: number;
  originalAmount: number;
  discountAmount: number;
  finalAmount: number;
}

export async function validateCouponAction(code: string, assetId: string) {
  try {
    const res = await fetch(`${BASE_URL}/coupons/validate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: code.trim(), assetId }),
      cache: "no-store",
    });

    const json = await res.json();
    if (!res.ok) {
      return {
        success: false,
        message: Array.isArray(json?.message)
          ? json.message[0]
          : json?.message || "Mã giảm giá không hợp lệ",
      };
    }

    return {
      success: true,
      data: (json?.data ?? json) as ValidateCouponResult,
    };
  } catch (error) {
    console.error("Lỗi validateCouponAction:", error);
    return { success: false, message: "Lỗi kết nối Backend" };
  }
}
