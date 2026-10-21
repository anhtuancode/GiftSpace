"use server";

import { cookies } from "next/headers";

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

// 5. Tab Bộ sưu tập đã lưu: Gọi AssetsModule
export async function getSavedAssetsAction() {
  try {
    const headers = await getAuthHeader();
    const res = await fetch(`${BASE_URL}/assets/saved`, {
      headers,
      cache: "no-store",
    });

    if (!res.ok) return [];
    const json = await res.json();
    return json?.data || json;
  } catch (error) {
    console.error("Lỗi getSavedAssetsAction:", error);
    return [];
  }
}