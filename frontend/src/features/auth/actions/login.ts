// src/features/auth/actions/login.ts
"use server";

import { cookies } from "next/headers";
import { AuthState, BackendLoginResponse } from "../types";

export async function loginAction(
  prevState: AuthState | null,
  formData: FormData
): Promise<AuthState> {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  if (!email || !password) {
    return {
      success: false,
      message: "Vui lòng nhập đầy đủ email và mật khẩu.",
    };
  }

  const baseUrl = process.env.BACKEND_API_URL || "http://localhost:8000/api/v1";

  try {
    const res = await fetch(`${baseUrl}/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
      cache: "no-store",
    });

    const result: BackendLoginResponse = await res.json();

    if (!res.ok || result.status !== "success") {
      return {
        success: false,
        message: result.message || "Tài khoản hoặc mật khẩu không chính xác.",
      };
    }

    const { accessToken, refreshToken, user } = result.data;
    const cookieStore = await cookies();

    cookieStore.set("access_token", accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 15,
    });

    cookieStore.set("refresh_token", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return {
      success: true,
      message: `Đăng nhập thành công! Xin chào ${user.name || user.email}`,
      user,
    };
  } catch (error) {
    console.error("Lỗi kết nối Backend:", error);
    return {
      success: false,
      message: "Không thể kết nối đến máy chủ Backend (localhost:8000).",
    };
  }
}