// frontend/src/features/admin/actions/analytics.actions.ts
"use server";

import { cookies } from "next/headers";

const RAW_BASE_URL =
  process.env.BACKEND_API_URL ||
  process.env.NEXT_PUBLIC_BACKEND_API_URL ||
  "http://localhost:8000/api/v1";

const BASE_URL = RAW_BASE_URL.replace(/\/+$/, "");

export type TimeRange = "today" | "7d" | "30d";

export interface DashboardData {
  kpis: {
    revenue: {
      current: number;
      growthRate: number;
    };
    newOrders: {
      current: number;
      completionRate: number;
      growthRate: number;
    };
    activeAssets: {
      total: number;
      activeCategories: number;
    };
    newCustomers: {
      current: number;
      growthRate: number;
    };
  };
  recentTransactions: Array<{
    id: string;
    code: string;
    name: string;
    product: string;
    amount: string;
    status: string;
    statusLabel: string;
    initials: string;
  }>;
  topSellingTemplates: Array<{
    rank: number;
    id: string;
    name: string;
    revenue: string;
    sales: string;
    growth: string;
    progress: number;
  }>;
}

export async function getDashboardAnalyticsAction(
  range: TimeRange = "7d"
): Promise<DashboardData | null> {
  try {
    const cookieStore = await cookies();
    // Hỗ trợ kiểm tra các tên cookie token phổ biến
    const token =
      cookieStore.get("access_token")?.value ||
      cookieStore.get("accessToken")?.value ||
      cookieStore.get("token")?.value;

    const res = await fetch(`${BASE_URL}/analytics/dashboard?range=${range}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      cache: "no-store",
    });

    if (!res.ok) {
      console.error(`[Analytics Action] Lỗi API HTTP ${res.status} từ ${BASE_URL}`);
      return null;
    }

    const json = await res.json();
    const rawData = json?.data || json;

    if (!rawData) return null;

    // Adapter an toàn đảm bảo kiểu dữ liệu luôn đúng chuẩn giao diện
    const sanitizedData: DashboardData = {
      kpis: {
        revenue: {
          current: Number(rawData.kpis?.revenue?.current || 0),
          growthRate: Number(rawData.kpis?.revenue?.growthRate || 0),
        },
        newOrders: {
          current: Number(rawData.kpis?.newOrders?.current ?? 0),
          completionRate: Number(rawData.kpis?.newOrders?.completionRate ?? 0),
          growthRate: Number(rawData.kpis?.newOrders?.growthRate ?? 0),
        },
        activeAssets: {
          total: Number(rawData.kpis?.activeAssets?.total || 0),
          activeCategories: Number(rawData.kpis?.activeAssets?.activeCategories || 0),
        },
        newCustomers: {
          current: Number(rawData.kpis?.newCustomers?.current || 0),
          growthRate: Number(rawData.kpis?.newCustomers?.growthRate || 0),
        },
      },
      recentTransactions: Array.isArray(rawData.recentTransactions)
        ? rawData.recentTransactions.map((tx: any) => ({
            id: String(tx.id || ""),
            code: String(tx.code || tx.orderCode || ""),
            name: String(tx.name || tx.customerName || "Khách hàng"),
            product: String(tx.product || tx.productTitle || "Template tùy chỉnh"),
            amount:
              typeof tx.amount === "number"
                ? `${Math.round(tx.amount).toLocaleString("vi-VN")}đ`
                : String(tx.amount || "0đ"),
            status: String(tx.status || "COMPLETED"),
            statusLabel: String(tx.statusLabel || "Hoàn tất"),
            initials: String(tx.initials || "KH"),
          }))
        : [],
      topSellingTemplates: Array.isArray(rawData.topSellingTemplates)
        ? rawData.topSellingTemplates.map((item: any, idx: number) => ({
            rank: Number(item.rank || idx + 1),
            id: String(item.id || ""),
            name: String(item.name || item.title || ""),
            revenue:
              typeof item.revenue === "number"
                ? `${Math.round(item.revenue).toLocaleString("vi-VN")}đ`
                : String(item.revenue || "0đ"),
            sales:
              typeof item.sales === "number"
                ? `${item.sales} lượt mua`
                : String(item.sales || "0 lượt mua"),
            growth: String(item.growth || "+0%"),
            progress: Number(item.progress || 0),
          }))
        : [],
    };

    return sanitizedData;
  } catch (error) {
    console.error("[Analytics Action] Lỗi gọi getDashboardAnalyticsAction:", error);
    return null;
  }
}