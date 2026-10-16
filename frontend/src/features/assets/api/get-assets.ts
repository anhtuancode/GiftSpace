// frontend/src/features/assets/api/get-assets.ts

export interface AssetItem {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  category: string;
  techStack: string[];
  thumbnailUrl: string;
  originalPrice: string | number;
  price: string | number;
  basePrice?: string | number;
  creator?: { name?: string | null } | null;
  version?: string;
  webDemoUrl: string | null;
  mobileDemoUrl: string | null;
  mobilePerfScore: number;
  interactiveSpeed: string;
  viewsCount: number;
  ordersCount: number;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

const BASE_URL =
  process.env.NEXT_PUBLIC_BACKEND_API_URL || "http://localhost:8000/api/v1";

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
  console.log("queryString", `${BASE_URL}/assets${queryString ? `?${queryString}` : ""}`);
  const res = await fetch(
    `${BASE_URL}/assets${queryString ? `?${queryString}` : ""}`,
    { cache: "no-store" }
  );

  const json = await res.json();
  const result = json?.data?.data || json?.data || json;

  return {
    items: (result?.items || []) as AssetItem[],
    meta: {
      total: Number(result?.meta?.total ?? result?.items?.length ?? 0),
      page: Number(result?.meta?.page ?? 1),
      limit: Number(result?.meta?.limit ?? 9),
      totalPages: Number(result?.meta?.totalPages ?? 1),
    },
  };
}