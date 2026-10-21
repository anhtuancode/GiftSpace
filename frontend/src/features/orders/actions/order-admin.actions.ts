// frontend/src/features/orders/actions/order-admin.actions.ts
"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";

const RAW_BASE_URL =
  process.env.BACKEND_API_URL ||
  process.env.NEXT_PUBLIC_BACKEND_API_URL ||
  "http://localhost:8000/api/v1";

const BASE_URL = RAW_BASE_URL.replace(/\/+$/, "");

export interface OrderItem {
  id: string;
  orderCode: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  customerNote?: string | null;
  adminNote?: string | null;
  resultUrl?: string | null;
  totalAmount: number | string;
  status: "NEW_REQUEST" | "CONTACTED" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED";
  createdAt: string;
  asset?: {
    title: string;
  };
}

export interface UpdateOrderPayload {
  status?: string;
  adminNote?: string;
  resultUrl?: string;
  totalAmount?: number;
}

async function getAuthHeaders() {
  const cookieStore = await cookies();
  const token = cookieStore.get("access_token")?.value;

  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

// 1. Lấy danh sách đơn hàng (GET /orders)
export async function fetchOrdersAction(): Promise<OrderItem[]> {
  try {
    const headers = await getAuthHeaders();
    const res = await fetch(`${BASE_URL}/orders`, {
      method: "GET",
      headers,
      cache: "no-store",
    });

    const json = await res.json();
    if (!res.ok) return [];

    const result = json?.data?.items || json?.data || json;
    return Array.isArray(result) ? result : [];
  } catch (error) {
    console.error("Lỗi fetchOrdersAction:", error);
    return [];
  }
}

// 2. Cập nhật chi tiết đơn hàng (PATCH /orders/:id)
export async function updateOrderAction(id: string, payload: UpdateOrderPayload) {
  try {
    const headers = await getAuthHeaders();
    const res = await fetch(`${BASE_URL}/orders/${id}`, {
      method: "PATCH",
      headers,
      body: JSON.stringify(payload),
    });

    const json = await res.json();
    if (!res.ok) {
      return { success: false, message: json.message || "Không thể cập nhật đơn hàng." };
    }

    revalidatePath("/admin/orders");
    revalidatePath("/admin");
    return { success: true, data: json.data || json };
  } catch (error) {
    console.error("Lỗi updateOrderAction:", error);
    return { success: false, message: "Lỗi kết nối tới máy chủ Backend." };
  }
}

// 3. Xóa đơn hàng (DELETE /orders/:id)
export async function deleteOrderAction(id: string) {
  try {
    const headers = await getAuthHeaders();
    const res = await fetch(`${BASE_URL}/orders/${id}`, {
      method: "DELETE",
      headers,
    });

    if (!res.ok) {
      const json = await res.json();
      return { success: false, message: json.message || "Không thể xóa đơn hàng này." };
    }

    revalidatePath("/admin/orders");
    revalidatePath("/admin");
    return { success: true };
  } catch (error) {
    console.error("Lỗi deleteOrderAction:", error);
    return { success: false, message: "Lỗi kết nối tới máy chủ Backend." };
  }
}