// frontend/src/features/assets/actions/asset-admin.actions.ts
"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";

const RAW_BASE_URL =
  process.env.BACKEND_API_URL ||
  process.env.NEXT_PUBLIC_BACKEND_API_URL ||
  "http://localhost:8000/api/v1";

const BASE_URL = RAW_BASE_URL.replace(/\/+$/, "");

export interface AssetPayload {
  title: string;
  slug?: string;
  category: string;
  originalPrice: number;
  price: number;
  thumbnailUrl: string;
  webDemoUrl?: string;
  mobileDemoUrl?: string;
  mobilePerfScore?: number;
  interactiveSpeed?: string;
  techStack?: string[];
  description?: string;
  isPublished?: boolean;
}

async function getAuthHeaders() {
  const cookieStore = await cookies();
  const token = cookieStore.get("access_token")?.value;

  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

// 1. CREATE (POST /api/v1/assets)
export async function createAssetAction(payload: AssetPayload) {
  try {
    const headers = await getAuthHeaders();
    const res = await fetch(`${BASE_URL}/assets`, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
    });

    const json = await res.json();
    if (!res.ok) {
      return {
        success: false,
        message: json.message || "Không thể tạo sản phẩm mới.",
      };
    }

    revalidatePath("/");
    revalidatePath("/admin");
    revalidatePath("/admin/assets");
    return { success: true, data: json.data };
  } catch (error) {
    console.error("Lỗi createAssetAction:", error);
    return { success: false, message: "Lỗi kết nối tới máy chủ backend." };
  }
}

// 2. UPDATE (PATCH /api/v1/assets/:id)
export async function updateAssetAction(id: string, payload: Partial<AssetPayload>) {
  try {
    const headers = await getAuthHeaders();
    const res = await fetch(`${BASE_URL}/assets/${id}`, {
      method: "PATCH",
      headers,
      body: JSON.stringify(payload),
    });

    const json = await res.json();
    if (!res.ok) {
      return {
        success: false,
        message: json.message || "Không thể cập nhật thông tin sản phẩm.",
      };
    }

    revalidatePath("/");
    revalidatePath("/admin");
    revalidatePath("/admin/assets");
    return { success: true, data: json.data };
  } catch (error) {
    console.error("Lỗi updateAssetAction:", error);
    return { success: false, message: "Lỗi kết nối tới máy chủ backend." };
  }
}

// 3. DELETE (DELETE /api/v1/assets/:id)
export async function deleteAssetAction(id: string) {
  try {
    const headers = await getAuthHeaders();
    const res = await fetch(`${BASE_URL}/assets/${id}`, {
      method: "DELETE",
      headers,
    });

    if (!res.ok) {
      const json = await res.json();
      return {
        success: false,
        message: json.message || "Không thể xóa sản phẩm này.",
      };
    }

    revalidatePath("/");
    revalidatePath("/admin");
    revalidatePath("/admin/assets");
    return { success: true };
  } catch (error) {
    console.error("Lỗi deleteAssetAction:", error);
    return { success: false, message: "Lỗi kết nối tới máy chủ backend." };
  }
}

export async function getAssetBySlugAction(slug: string) {
  try {
    const res = await fetch(`${BASE_URL}/assets/${slug}`, {
      method: "GET",
      cache: "no-store",
    });

    if (!res.ok) return null;
    const json = await res.json();
    return json?.data || json;
  } catch (error) {
    console.error("Lỗi getAssetBySlugAction:", error);
    return null;
  }
}