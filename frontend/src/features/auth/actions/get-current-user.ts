// src/features/auth/actions/get-current-user.ts
"use server";

import { cookies } from "next/headers";
import { connection } from "next/server";
import { User } from "../types";
import { rethrowIfNextInternalError } from "@/lib/next-error";

function decodeJwtFallback(token: string): User | null {
  try {
    const payloadBase64 = token.split(".")[1];
    if (!payloadBase64) return null;

    const decoded = JSON.parse(
      Buffer.from(payloadBase64, "base64").toString("utf-8"),
    );

    if (decoded.exp && Date.now() >= decoded.exp * 1000) {
      return null;
    }

    return {
      id: decoded.sub || decoded.id,
      email: decoded.email,
      name: decoded.name || decoded.email?.split("@")[0],
      role: decoded.role || "USER",
      avatar: decoded.avatar || null,
    } as User;
  } catch {
    return null;
  }
}

export async function getCurrentUser(): Promise<User | null> {
  // Báo cho Next.js 16 đây là dữ liệu động theo request, tránh fetch() bị treo khi prerender
  await connection();

  const cookieStore = await cookies();
  const token = cookieStore.get("access_token")?.value;

  if (!token) return null;

  const baseUrl = (
    process.env.BACKEND_API_URL ||
    process.env.NEXT_PUBLIC_BACKEND_API_URL ||
    "http://localhost:8000/api/v1"
  ).replace(/\/+$/, "");

  try {
    const res = await fetch(`${baseUrl}/users/me`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    });

    if (res.ok) {
      const data = await res.json();
      return data.data || data.user || null;
    }

    return decodeJwtFallback(token);
  } catch (error) {
    rethrowIfNextInternalError(error);
    const causeCode = (error as { cause?: { code?: string } })?.cause?.code;
    if (causeCode === "ECONNREFUSED") {
      console.warn(`[Auth] Không kết nối được Backend tại ${baseUrl} (ECONNREFUSED). Hãy chạy "npm run start:dev" trong thư mục backend/.`);
      return decodeJwtFallback(token);
    }
    console.error("Lỗi lấy thông tin user:", error);
    return null;
  }
}

export async function logoutAction() {
  const cookieStore = await cookies();
  cookieStore.delete("access_token");
  cookieStore.delete("refresh_token");
}
