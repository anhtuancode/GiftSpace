// frontend/src/features/users/actions/user-admin.actions.ts
"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";

const BASE_URL = process.env.BACKEND_API_URL || "http://localhost:8000/api/v1";

export interface UserItem {
  id: string;
  name: string | null;
  email: string;
  phone?: string | null;
  role: "ADMIN" | "USER";
  createdAt: string;
}

// Hàm lấy Headers có đính kèm JWT Token của Admin
async function getAuthHeaders() {
  const cookieStore = await cookies();
  const token = cookieStore.get("access_token")?.value;

  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

// 1. Lấy danh sách toàn bộ người dùng (GET /users)
export async function findAll(): Promise<UserItem[]> {
  try {
    const headers = await getAuthHeaders();
    const res = await fetch(`${BASE_URL}/users`, {
      method: "GET",
      headers,
      cache: "no-store",
    });

    const json = await res.json();
    if (!res.ok) return [];

    const result = json?.data || json;
    return Array.isArray(result) ? result : result?.items || [];
  } catch (error) {
    console.error("Lỗi fetchUsersAction:", error);
    return [];
  }
}

// 2. Cập nhật thông tin người dùng (PATCH /users/:id)
export async function update(id: string, payload: { name?: string; phone?: string; role?: "ADMIN" | "USER" }) {
  try {
    const headers = await getAuthHeaders();
    const res = await fetch(`${BASE_URL}/users/${id}`, {
      method: "PATCH",
      headers,
      body: JSON.stringify(payload),
    });

    const json = await res.json();
    if (!res.ok) {
      return {
        success: false,
        message: json.message || "Không thể cập nhật thông tin người dùng.",
      };
    }

    revalidatePath("/admin/users");
    return { success: true, data: json.data || json };
  } catch (error) {
    console.error("Lỗi updateUserAction:", error);
    return { success: false, message: "Lỗi kết nối đến máy chủ Backend." };
  }
}

// 3. Xóa người dùng (DELETE /users/:id)
export async function deleteUser(id: string) {
  try {
    const headers = await getAuthHeaders();
    const res = await fetch(`${BASE_URL}/users/${id}`, {
      method: "DELETE",
      headers,
    });

    const json = await res.json();
    if (!res.ok) {
      return {
        success: false,
        message: json.message || "Không thể xóa người dùng này.",
      };
    }

    revalidatePath("/admin/users");
    return { success: true };
  } catch (error) {
    console.error("Lỗi deleteUserAction:", error);
    return { success: false, message: "Lỗi kết nối đến máy chủ Backend." };
  }
}