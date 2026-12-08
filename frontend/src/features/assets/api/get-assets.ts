// frontend/src/features/assets/api/get-assets.ts
// ⚠️ ĐẢM BẢO KHÔNG CÓ DÒNG "use server"; Ở ĐÂY

export interface AssetItem {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  category: string;
  techStack: string[];
  thumbnailUrl: string;
  originalPrice: number | string;
  price: number | string;
  basePrice?: number | string;
  webDemoUrl: string | null;
  mobileDemoUrl: string | null;
  mobilePerfScore: number;
  interactiveSpeed: string;
  viewsCount: number;
  ordersCount: number;
  isPublished: boolean;
  version?: string;
  createdAt: string;
  updatedAt: string;
  creator?: {
    name?: string;
  };
}

const RAW_BASE_URL =
  process.env.NEXT_PUBLIC_BACKEND_API_URL ||
  process.env.BACKEND_API_URL ||
  "http://localhost:8000/api/v1";

const BASE_URL = RAW_BASE_URL.replace(/\/+$/, "");

export async function fetchAssets(params?: {
  category?: string;
  search?: string;
  includeHidden?: boolean;
  page?: number;
  limit?: number;
}) {
  const searchParams = new URLSearchParams();
  if (params?.category && params.category !== "ALL") {
    searchParams.set("category", params.category);
  }
  if (params?.search) searchParams.set("search", params.search);
  if (params?.includeHidden) searchParams.set("includeHidden", "true");
  if (params?.page) searchParams.set("page", String(params.page));
  if (params?.limit) searchParams.set("limit", String(params.limit));

  const queryString = searchParams.toString();
  const url = `${BASE_URL}/assets${queryString ? `?${queryString}` : ""}`;

  const res = await fetch(url, {
    method: "GET",
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Lỗi tải danh sách sản phẩm HTTP ${res.status}`);
  }

  const json = await res.json();
  const result = json?.data?.data || json?.data || json;

  return {
    items: (result?.items || result || []) as AssetItem[],
    meta: {
      total: Number(result?.meta?.total ?? result?.items?.length ?? 0),
      page: Number(result?.meta?.page ?? 1),
      limit: Number(result?.meta?.limit ?? 50),
      totalPages: Number(result?.meta?.totalPages ?? 1),
    },
  };
}

export async function fetchAssetBySlug(idOrSlug: string): Promise<AssetItem | null> {
  try {
    const res = await fetch(`${BASE_URL}/assets/${encodeURIComponent(idOrSlug)}`, {
      method: "GET",
      cache: "no-store",
    });

    if (!res.ok) return null;
    const json = await res.json();
    return (json?.data?.data || json?.data || json) as AssetItem;
  } catch (error) {
    console.error("Lỗi fetchAssetBySlug:", error);
    return null;
  }
}