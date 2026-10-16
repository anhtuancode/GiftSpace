// frontend/src/features/assets/actions/asset-admin.actions.ts
"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";

const BASE_URL = process.env.BACKEND_API_URL || "http://localhost:8000/api/v1";

export interface AssetPayload {
  title: string;
  category: string;
  originalPrice: number;
  price: number;
  thumbnailUrl: string;
  webDemoUrl?: string;
  mobileDemoUrl?: string;
  techStack?: string[];
  description?: string;
  isPublished?: boolean;
}

// Hàm lấy JWT token từ HttpOnly Cookie để vượt qua JwtAuthGuard & RolesGuard(Role.ADMIN)
async function getAuthHeaders() {
  const cookieStore = await cookies();
  const token = cookieStore.get("access_token")?.value;

  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

// 1. Tạo sản phẩm mới (POST /api/v1/assets)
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
        message: json.message || "Không thể tạo sản phẩm (Kiểm tra quyền ADMIN).",
      };
    }

    revalidatePath("/");
    revalidatePath("/admin");
    revalidatePath("/admin/assets");

    return { success: true, data: json.data };
  } catch (error) {
    console.error("Lỗi createAssetAction:", error);
    return { success: false, message: "Không thể kết nối đến máy chủ Backend." };
  }
}

// 2. Cập nhật sản phẩm (PATCH /api/v1/assets/:id)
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
        message: json.message || "Không thể cập nhật sản phẩm.",
      };
    }

    revalidatePath("/");
    revalidatePath("/admin");
    revalidatePath("/admin/assets");

    return { success: true, data: json.data };
  } catch (error) {
    console.error("Lỗi updateAssetAction:", error);
    return { success: false, message: "Không thể kết nối đến máy chủ Backend." };
  }
}

// 3. Xóa sản phẩm (DELETE /api/v1/assets/:id)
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
    return { success: false, message: "Không thể kết nối đến máy chủ Backend." };
  }
}