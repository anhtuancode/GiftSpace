// src/features/auth/actions/get-current-user.ts
"use server";

import { cookies } from "next/headers";
import { User } from "../types";

export async function getCurrentUser(): Promise<User | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get("access_token")?.value;

  if (!token) return null;

  const baseUrl = process.env.BACKEND_API_URL || "http://localhost:8000/api/v1";

  try {
    const res = await fetch(`${baseUrl}/auth/me`, {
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

    // Dự phòng: Nếu backend chưa có route /auth/me, decode tạm thời payload của JWT
    const payloadBase64 = token.split(".")[1];
    if (payloadBase64) {
      const decoded = JSON.parse(
        Buffer.from(payloadBase64, "base64").toString("utf-8")
      );
      return {
        id: decoded.sub || decoded.id,
        email: decoded.email,
        name: decoded.name || decoded.email?.split("@")[0],
        role: decoded.role || "USER",
        avatar: decoded.avatar || null,
      } as User;
    }

    return null;
  } catch (error) {
    console.error("Lỗi lấy thông tin user:", error);
    return null;
  }
}

export async function logoutAction() {
  const cookieStore = await cookies();
  cookieStore.delete("access_token");
  cookieStore.delete("refresh_token");
}