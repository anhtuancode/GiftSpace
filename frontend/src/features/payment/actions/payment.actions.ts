// frontend/src/features/payment/actions/payment.actions.ts
"use server";

import { cookies } from "next/headers";
import { rethrowIfNextInternalError } from "@/lib/next-error";

const RAW_BASE_URL =
  process.env.BACKEND_API_URL ||
  process.env.NEXT_PUBLIC_BACKEND_API_URL ||
  "http://localhost:8000/api/v1";

const BASE_URL = RAW_BASE_URL.replace(/\/+$/, "");

export interface VietQRResponse {
  provider?: "PAYOS";
  orderCode: string;
  payosOrderCode?: number;
  paymentLinkId?: string;
  amount: number;
  amountUsd?: number;
  amountVnd: number;
  exchangeRate?: number;
  status: string;
  customerName: string;
  assetTitle: string;
  zaloPhone?: string;
  bankInfo: {
    bankId: string;
    bin?: string;
    accountNumber: string;
    accountName: string;
  };
  transferContent: string;
  description?: string;
  qrCode?: string;
  qrDataUrl?: string;
  qrImageUrl: string;
  checkoutUrl?: string;
  expiredAt?: number;
}

export interface CheckOrderStatusResponse {
  orderCode: string;
  status: string;
  isPaid: boolean;
  isExpired?: boolean;
  paidAt?: string | null;
  transactionId?: string | null;
  updatedAt: string;
}

async function getAuthHeaders() {
  const cookieStore = await cookies();
  const token = cookieStore.get("access_token")?.value;

  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

/**
 * 1. Lấy thông tin VietQR động từ PayOS kèm thông báo lỗi chi tiết nếu thất bại
 * Kết nối: POST /payment/vietqr
 */
export async function getVietQRResultAction(orderCode: string): Promise<{
  success: boolean;
  data: VietQRResponse | null;
  message?: string;
}> {
  try {
    const headers = await getAuthHeaders();
    const res = await fetch(`${BASE_URL}/payment/vietqr`, {
      method: "POST",
      headers,
      body: JSON.stringify({ orderCode }),
      cache: "no-store",
    });

    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      const msg = Array.isArray(json?.message)
        ? json.message[0]
        : json?.message || `Khởi tạo mã thanh toán VietQR thất bại (HTTP ${res.status})`;
      console.error(`Lỗi getVietQRResultAction HTTP ${res.status}:`, msg);
      return { success: false, data: null, message: msg };
    }

    const data = (json?.data?.data || json?.data || json) as VietQRResponse;
    return { success: true, data };
  } catch (error) {
    rethrowIfNextInternalError(error);
    console.error("Lỗi getVietQRResultAction:", error);
    return {
      success: false,
      data: null,
      message: "Không thể kết nối máy chủ thanh toán. Vui lòng thử lại.",
    };
  }
}

export async function getVietQRAction(orderCode: string): Promise<VietQRResponse | null> {
  const result = await getVietQRResultAction(orderCode);
  return result.data;
}

/**
 * 2. Kiểm tra trạng thái đơn hàng (Polling client)
 * Kết nối: GET /payment/status/:orderCode
 */
export async function checkOrderStatusAction(
  orderCode: string
): Promise<CheckOrderStatusResponse | null> {
  try {
    const headers = await getAuthHeaders();
    const res = await fetch(`${BASE_URL}/payment/status/${orderCode}`, {
      method: "GET",
      headers,
      cache: "no-store",
    });

    if (!res.ok) {
      return null;
    }

    const json = await res.json();
    return (json?.data?.data || json?.data || json) as CheckOrderStatusResponse;
  } catch (error) {
    rethrowIfNextInternalError(error);
    console.error("Lỗi checkOrderStatusAction:", error);
    return null;
  }
}