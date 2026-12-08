"use server";

import { cookies } from "next/headers";
import { rethrowIfNextInternalError } from "@/lib/next-error";

const RAW_BASE_URL =
  process.env.BACKEND_API_URL ||
  process.env.NEXT_PUBLIC_BACKEND_API_URL ||
  "http://localhost:8000/api/v1";

const BASE_URL = RAW_BASE_URL.replace(/\/+$/, "");

async function getAuthHeader() {
  const cookieStore = await cookies();
  const token =
    cookieStore.get("access_token")?.value ||
    cookieStore.get("accessToken")?.value ||
    cookieStore.get("token")?.value;

  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

// 1. Tab Thông tin & Thẻ thống kê: Gọi UsersModule
export async function getProfileOverviewAction() {
  try {
    const headers = await getAuthHeader();
    const [userRes, statsRes] = await Promise.all([
      fetch(`${BASE_URL}/users/me`, { headers, cache: "no-store" }),
      fetch(`${BASE_URL}/users/me/stats`, { headers, cache: "no-store" }),
    ]);

    if (!userRes.ok || !statsRes.ok) return null;

    return {
      user: (await userRes.json())?.data || (await userRes.json()),
      stats: (await statsRes.json())?.data || (await statsRes.json()),
    };
  } catch (error) {
    rethrowIfNextInternalError(error);
    console.error("Lỗi getProfileOverviewAction:", error);
    return null;
  }
}

// 2. Tab Đơn hàng của tôi: Gọi OrdersModule
export async function getMyPurchasedOrdersAction(category = "ALL", keyword = "") {
  try {
    const headers = await getAuthHeader();
    const params = new URLSearchParams();
    if (category && category !== "ALL") params.append("category", category);
    if (keyword) params.append("keyword", keyword);

    const res = await fetch(`${BASE_URL}/orders/my-orders?${params.toString()}`, {
      headers,
      cache: "no-store",
    });

    if (!res.ok) return { categoryCounts: { ALL: 0 }, data: [] };
    const json = await res.json();
    return json?.data || json;
  } catch (error) {
    rethrowIfNextInternalError(error);
    console.error("Lỗi getMyPurchasedOrdersAction:", error);
    return { categoryCounts: { ALL: 0 }, data: [] };
  }
}

// 3. Tab Lịch sử xem gần đây: Gọi AssetsModule
export async function getRecentViewedAssetsAction() {
  try {
    const headers = await getAuthHeader();
    const res = await fetch(`${BASE_URL}/assets/views/recent`, {
      headers,
      cache: "no-store",
    });

    if (!res.ok) return [];
    const json = await res.json();
    return json?.data || json;
  } catch (error) {
    rethrowIfNextInternalError(error);
    console.error("Lỗi getRecentViewedAssetsAction:", error);
    return [];
  }
}

// 4. Xóa lịch sử xem: Gọi AssetsModule
export async function clearRecentViewedAssetsAction() {
  try {
    const headers = await getAuthHeader();
    const res = await fetch(`${BASE_URL}/assets/views/recent`, {
      method: "DELETE",
      headers,
    });
    return res.ok;
  } catch (error) {
    console.error("Lỗi clearRecentViewedAssetsAction:", error);
    return false;
  }
}

// 5. Lấy danh sách Bộ sưu tập đã lưu: GET /assets/saved
export async function getSavedAssetsAction() {
  try {
    const headers = await getAuthHeader();
    const res = await fetch(`${BASE_URL}/assets/saved`, {
      headers,
      cache: "no-store",
    });

    if (!res.ok) return [];
    const json = await res.json();
    const data = json?.data ?? json;
    return Array.isArray(data) ? data : [];
  } catch (error) {
    rethrowIfNextInternalError(error);
    console.error("Lỗi getSavedAssetsAction:", error);
    return [];
  }
}

// 6. Toggle lưu sản phẩm yêu thích: POST /assets/:id/save
export async function toggleSaveAssetAction(assetId: string) {
  try {
    const headers = await getAuthHeader();
    const res = await fetch(`${BASE_URL}/assets/${assetId}/save`, {
      method: "POST",
      headers,
    });

    const json = await res.json();
    if (!res.ok) {
      return {
        success: false,
        message: json?.message || "Không thể cập nhật danh sách yêu thích",
      };
    }

    const data = json?.data ?? json;
    return {
      success: true,
      isSaved: Boolean(data?.isSaved),
      message: data?.message || "Đã cập nhật bộ sưu tập",
    };
  } catch (error) {
    console.error("Lỗi toggleSaveAssetAction:", error);
    return { success: false, message: "Lỗi kết nối máy chủ" };
  }
}

// 7. Ghi nhận lượt xem: POST /assets/:id/view
export async function recordAssetViewAction(assetId: string) {
  try {
    const headers = await getAuthHeader();
    await fetch(`${BASE_URL}/assets/${assetId}/view`, {
      method: "POST",
      headers,
    });
  } catch {
    // Non-blocking
  }
}

// 8. Cập nhật hồ sơ cá nhân: PATCH /users/me (chỉ dùng các trường an toàn)
export async function updateProfileAction(payload: {
  name?: string;
  phone?: string;
  avatar?: string;
  currentPassword?: string;
  password?: string;
}) {
  try {
    const headers = await getAuthHeader();
    const res = await fetch(`${BASE_URL}/users/me`, {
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
          : json?.message || "Cập nhật hồ sơ thất bại",
      };
    }

    return {
      success: true,
      data: json?.data ?? json,
    };
  } catch (error) {
    console.error("Lỗi updateProfileAction:", error);
    return { success: false, message: "Lỗi kết nối máy chủ" };
  }
}