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
  paidAt?: string | null;
  transactionId?: string | null;
  totalAmount: number | string;
  status: "NEW_REQUEST" | "CONTACTED" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED";
  createdAt: string;
  asset?: {
    title: string;
  };
}

export interface CreateOrderPayload {
  assetId: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  customerNote?: string;
  couponCode?: string;
  paymentMethod?: "VIETQR";
}

async function getAuthHeaders() {
  const cookieStore = await cookies();
  const token = cookieStore.get("access_token")?.value;

  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

// 1. Tạo phiên thanh toán mới (chỉ xuất hiện lên Admin sau khi PayOS xác nhận đã chuyển tiền)
export async function createOrderAction(payload: CreateOrderPayload) {
  try {
    const headers = await getAuthHeaders();
    const res = await fetch(`${BASE_URL}/orders`, {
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
          : json.message || "Khởi tạo phiên thanh toán thất bại",
      };
    }

    const data = json?.data?.data || json?.data || json;
    return { success: true, data: data as OrderItem };
  } catch (error) {
    console.error("Lỗi createOrderAction:", error);
    return { success: false, message: "Lỗi kết nối Backend" };
  }
}

// Hủy phiên chờ quét QR trước khi chuyển khoản (hoàn lại mã giảm giá ngay lập tức)
export async function cancelPendingOrderAction(orderCode: string) {
  try {
    const headers = await getAuthHeaders();
    const res = await fetch(`${BASE_URL}/orders/${encodeURIComponent(orderCode)}/cancel-pending`, {
      method: "POST",
      headers,
    });

    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        success: false,
        message: json?.message || "Không thể hủy phiên chờ thanh toán",
      };
    }

    return { success: true };
  } catch (error) {
    console.error("Lỗi cancelPendingOrderAction:", error);
    return { success: false, message: "Lỗi kết nối Backend" };
  }
}

// 2. Lấy danh sách đơn hàng đã thanh toán cho Admin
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

// 3. Cập nhật tiến độ bàn giao đơn hàng đã thanh toán (chỉ sửa status sau thanh toán, resultUrl, adminNote)
export async function updateOrderAction(
  id: string,
  payload: {
    status?: string;
    adminNote?: string;
    resultUrl?: string;
  },
) {
  try {
    const headers = await getAuthHeaders();
    const res = await fetch(`${BASE_URL}/orders/${id}`, {
      method: "PATCH",
      headers,
      body: JSON.stringify(payload),
    });

    const json = await res.json();
    if (!res.ok) {
      return { success: false, message: json.message || "Cập nhật thất bại" };
    }

    revalidatePath("/admin/orders");
    revalidatePath("/admin");
    return { success: true, data: json.data || json };
  } catch (error) {
    console.error("Lỗi updateOrderAction:", error);
    return { success: false, message: "Lỗi kết nối Backend" };
  }
}

// 4. Xóa đơn hàng
export async function deleteOrderAction(id: string) {
  try {
    const headers = await getAuthHeaders();
    const res = await fetch(`${BASE_URL}/orders/${id}`, {
      method: "DELETE",
      headers,
    });

    if (!res.ok) {
      const json = await res.json();
      return { success: false, message: json.message || "Xóa thất bại" };
    }

    revalidatePath("/admin/orders");
    revalidatePath("/admin");
    return { success: true };
  } catch (error) {
    console.error("Lỗi deleteOrderAction:", error);
    return { success: false, message: "Lỗi kết nối Backend" };
  }
}

export interface PublicOrderDetail {
  orderCode: string;
  customerName: string;
  customerPhone: string;
  status: "NEW_REQUEST" | "CONTACTED" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED";
  totalAmount: number | string;
  paidAt?: string | null;
  transactionId?: string | null;
  resultUrl?: string | null;
  adminNote?: string | null;
  createdAt: string;
  updatedAt: string;
  asset?: {
    title: string;
    thumbnailUrl?: string;
  };
}

export async function getPublicOrderByCodeAction(orderCode: string): Promise<PublicOrderDetail | null> {
  try {
    const res = await fetch(`${BASE_URL}/orders/tracking/${orderCode}`, {
      method: "GET",
      cache: "no-store",
    });

    if (!res.ok) return null;
    const json = await res.json();
    return (json?.data || json) as PublicOrderDetail;
  } catch (error) {
    console.error("Lỗi getPublicOrderByCodeAction:", error);
    return null;
  }
}
